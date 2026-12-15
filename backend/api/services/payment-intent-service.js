"use strict";

const { Op } = require("sequelize");
const { orderModel, paymentIntentModel, sequelize } = require("../../models");
const { config, assertEnabledConfig } = require("../../integrations/machbank-emerchant/config");
const { generateDynamicQr } = require("../../integrations/machbank-emerchant/qr.service");
const {
  MachbankConfigError,
  publicConfigMessage,
  publicBankMessage,
  logMachbankIssue,
  sanitizeRawInitiateResponse,
  sanitizeRawConfirmPayload,
} = require("../../integrations/machbank-emerchant/errors");
const { verifyGetPaySignature } = require("../../integrations/machbank-emerchant/crypto/verify-getpay");
const { syncMachbankWebSocket } = require("../../integrations/machbank-emerchant/ws-lifecycle");
const { probeCheckTxnStatus } = require("../../integrations/machbank-emerchant/probe-check-txn");
const orderService = require("./order-service");
const { broadcastPaymentEvent } = require("../../helpers/send-notification");
const logger = require("../../configs/logger");

function buildMerchantTxnRef(orderId, attempt) {
  return `NR-${orderId}-${Date.now()}-${attempt}`;
}

function buildSettlementLookupConditions(event) {
  const orConditions = [];
  // request_id on nqrws == NCHL validationTraceId captured at QR generation.
  if (event.requestId) {
    orConditions.push({ validationTraceId: event.requestId });
  }
  if (event.merchantTxnRef) {
    orConditions.push({ merchantTxnRef: event.merchantTxnRef });
  }
  if (event.gatewayTxnId) {
    orConditions.push({ gatewayTxnId: event.gatewayTxnId });
  }
  return orConditions;
}

const initiateQrPayment = async (req) => {
  try {
    try {
      assertEnabledConfig();
    } catch (configError) {
      if (configError instanceof MachbankConfigError) {
        return {
          status: 503,
          success: false,
          message: publicConfigMessage(configError.code),
        };
      }
      logMachbankIssue("initiateQrPayment config", { message: configError.message });
      return {
        status: 503,
        success: false,
        message: publicConfigMessage(),
      };
    }

    const { orderId, amount, accountId } = req.body;
    const userId = req.user.id;

    const order = await orderModel.findByPk(orderId);
    if (!order) {
      return { status: 404, success: false, message: "Order not found" };
    }
    if (["completed", "cancelled"].includes(order.status)) {
      return {
        status: 400,
        success: false,
        message: "Cannot create QR payment for a closed order",
      };
    }

    const payable = Number(order.payableAmount ?? order.totalAmount);
    const payAmount = amount != null ? Number(amount) : payable;
    if (!payAmount || payAmount <= 0) {
      return { status: 400, success: false, message: "Invalid payment amount" };
    }
    if (payAmount > payable + 0.01) {
      return {
        status: 400,
        success: false,
        message: `Amount exceeds payable balance (${payable})`,
      };
    }

    const transaction = await sequelize.transaction();
    try {
      const existingPending = await paymentIntentModel.findOne({
        where: {
          orderId,
          status: "pending",
          expiresAt: { [Op.gt]: new Date() },
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existingPending) {
        const existingAmount = Number(existingPending.amount);
        const amountMatches =
          Math.abs(existingAmount - payAmount) < 0.01 &&
          (accountId == null ||
            existingPending.accountId == null ||
            Number(existingPending.accountId) === Number(accountId));

        if (amountMatches) {
          await transaction.commit();
          await syncMachbankWebSocket();
          return {
            status: 200,
            success: true,
            message: "Existing pending QR payment returned",
            data: formatIntentResponse(existingPending),
          };
        }

        await paymentIntentModel.update(
          { status: "cancelled" },
          {
            where: {
              orderId,
              status: "pending",
              expiresAt: { [Op.gt]: new Date() },
            },
            transaction,
          },
        );
      }

      const priorAttempts = await paymentIntentModel.count({
        where: { orderId },
        transaction,
      });
      const attempt = priorAttempts + 1;
      const merchantTxnRef = buildMerchantTxnRef(orderId, attempt);
      const expiresAt = new Date(
        Date.now() + config.qrExpirySeconds * 1000,
      );

      let qrResult;
      try {
        qrResult = await generateDynamicQr({
          amount: payAmount,
          merchantTxnRef,
        });
      } catch (err) {
        await transaction.rollback();
        logMachbankIssue("generateDynamicQr failed", {
          message: err.message,
          bankCode: err.bankCode,
          response: err.responseData || err.response?.data,
        });
        return {
          status: 502,
          success: false,
          message: publicBankMessage(),
        };
      }

      const intent = await paymentIntentModel.create(
        {
          orderId,
          amount: payAmount,
          currency: /^\d+$/.test(String(config.currency || ""))
            ? "NPR"
            : String(config.currency || "NPR").slice(0, 3).toUpperCase(),
          merchantTxnRef,
          validationTraceId: qrResult.validationTraceId || null,
          status: "pending",
          qrPayload: qrResult.qrPayload,
          qrImageUrl: qrResult.qrImageUrl,
          expiresAt,
          accountId: accountId || null,
          userId,
          attempt,
          rawInitiateResponse: sanitizeRawInitiateResponse(qrResult.raw),
        },
        { transaction },
      );

      await orderModel.update(
        { paymentStatus: "pending" },
        { where: { id: orderId }, transaction },
      );

      await transaction.commit();
      try {
        await syncMachbankWebSocket();
      } catch (wsErr) {
        logMachbankIssue("syncMachbankWebSocket after initiate", {
          message: wsErr.message,
        });
      }

      return {
        status: 201,
        success: true,
        message: "QR payment initiated",
        data: formatIntentResponse(intent),
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logMachbankIssue("initiateQrPayment", { message: error.message });
    return {
      status: 500,
      success: false,
      message: "Unable to start QR payment. Try again or contact support.",
    };
  }
};

const getIntentStatus = async (req) => {
  let intent = await paymentIntentModel.findByPk(req.params.id, {
    include: [{ model: orderModel, as: "order", attributes: ["id", "paymentStatus", "payableAmount"] }],
  });
  if (!intent) {
    return { status: 404, success: false, message: "Payment intent not found" };
  }

  // Admin polls this every few seconds while the QR is up. Keep nqrws alive so a
  // dropped Passenger/idle connection can recover before the customer pays.
  // Also run a one-shot check-txn probe: Passenger often kills the long-lived
  // socket, so bank COMPLETED events are missed unless we re-query on each poll.
  if (intent.status === "pending" && new Date(intent.expiresAt) > new Date()) {
    try {
      await syncMachbankWebSocket();
    } catch (err) {
      logger.warn(`getIntentStatus: nqrws sync failed: ${err.message}`);
    }

    if (intent.validationTraceId) {
      try {
        const event = await probeCheckTxnStatus(intent.validationTraceId, {
          timeoutMs: 3500,
        });
        if (event && (event.status === "paid" || event.status === "failed")) {
          await settleFromGatewayEvent(event);
          intent = await paymentIntentModel.findByPk(req.params.id, {
            include: [
              {
                model: orderModel,
                as: "order",
                attributes: ["id", "paymentStatus", "payableAmount"],
              },
            ],
          });
        }
      } catch (err) {
        logger.warn(`getIntentStatus: nqrws probe failed: ${err.message}`);
      }
    }
  }

  return {
    status: 200,
    success: true,
    data: formatIntentResponse(intent),
  };
};

const cancelIntent = async (req) => {
  const intent = await paymentIntentModel.findByPk(req.params.id);
  if (!intent) {
    return { status: 404, success: false, message: "Payment intent not found" };
  }
  if (intent.status !== "pending") {
    return {
      status: 400,
      success: false,
      message: `Cannot cancel intent with status ${intent.status}`,
    };
  }
  await intent.update({ status: "cancelled" });
  await syncMachbankWebSocket();
  return {
    status: 200,
    success: true,
    message: "Payment intent cancelled",
    data: formatIntentResponse(intent),
  };
};

const settleFromGatewayEvent = async (event) => {
  // Control / auth frames are handled in the WS client — ignore here.
  if (event?.type === "control" || event?.type === "error") {
    return { handled: false, reason: event.type };
  }

  const transaction = await sequelize.transaction();
  try {
    const orConditions = buildSettlementLookupConditions(event);
    if (!orConditions.length) {
      await transaction.rollback();
      return { handled: false, reason: "missing_lookup_keys" };
    }

    const intent = await paymentIntentModel.findOne({
      where: { status: "pending", [Op.or]: orConditions },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!intent) {
      await transaction.rollback();
      logger.warn(
        "No pending payment intent matched gateway event " +
          `(status=${event.status} request_id=${event.requestId || "?"} ` +
          `ref=${event.merchantTxnRef || "?"} gatewayTxnId=${event.gatewayTxnId || "?"}).`,
      );
      return { handled: false };
    }

    if (intent.status === "paid") {
      await transaction.commit();
      await syncMachbankWebSocket();
      return { handled: true, duplicate: true };
    }

    if (event.status === "failed") {
      await intent.update(
        {
          status: "failed",
          rawConfirmPayload: event.raw,
          gatewayTxnId: event.gatewayTxnId || intent.gatewayTxnId,
        },
        { transaction },
      );
      await transaction.commit();
      await syncMachbankWebSocket();
      return { handled: true };
    }

    if (event.status !== "paid") {
      await transaction.rollback();
      return { handled: false };
    }

    // validationTraceId is a bank-issued secret (never in the QR). A match
    // authenticates the WS event even without a getpay signature.
    const matchedByTrace = Boolean(
      event.requestId && intent.validationTraceId === event.requestId,
    );

    if (event.signature) {
      if (!verifyGetPaySignature(event, event.signature)) {
        await transaction.rollback();
        logger.error("getpay signature verification failed");
        return { handled: false, reason: "invalid_signature" };
      }
    } else if (!matchedByTrace && config.requireGetpaySignature) {
      await transaction.rollback();
      logger.error(
        "Rejected paid event: no getpay signature and no validationTraceId match",
      );
      return { handled: false, reason: "untrusted_event" };
    }

    const confirmedAmount = event.amount ?? Number(intent.amount);
    if (Math.abs(confirmedAmount - Number(intent.amount)) > 0.01) {
      await transaction.rollback();
      logger.error(
        `Amount mismatch intent=${intent.amount} confirmed=${confirmedAmount}`,
      );
      return { handled: false, reason: "amount_mismatch" };
    }

    await intent.update(
      {
        status: "paid",
        gatewayTxnId: event.gatewayTxnId || intent.gatewayTxnId,
        rawConfirmPayload: sanitizeRawConfirmPayload(event),
      },
      { transaction },
    );

    const settleResult = await orderService.finalizeQrPayment(
      {
        orderId: intent.orderId,
        amount: Number(intent.amount),
        accountId: intent.accountId,
        userId: intent.userId,
        paymentIntentId: intent.id,
        gatewayReference: event.gatewayTxnId || intent.merchantTxnRef,
        remarks: `NEPALPAY QR ${intent.merchantTxnRef}`,
      },
      transaction,
    );

    if (!settleResult.success) {
      await transaction.rollback();
      return { handled: false, reason: settleResult.message };
    }

    await transaction.commit();

    broadcastPaymentEvent({
      type: "payment_received",
      orderId: intent.orderId,
      paymentIntentId: intent.id,
      amount: Number(intent.amount),
      merchantTxnRef: intent.merchantTxnRef,
      gatewayTxnId: event.gatewayTxnId,
    });

    await syncMachbankWebSocket();

    return { handled: true, intentId: intent.id };
  } catch (err) {
    await transaction.rollback();
    logger.error("settleFromGatewayEvent", err.message);
    throw err;
  }
};

function formatIntentResponse(intent) {
  const plain = intent.toJSON ? intent.toJSON() : intent;
  return {
    id: plain.id,
    orderId: plain.orderId,
    amount: Number(plain.amount),
    currency: plain.currency,
    merchantTxnRef: plain.merchantTxnRef,
    gatewayTxnId: plain.gatewayTxnId,
    status: plain.status,
    qrPayload: plain.qrPayload,
    qrImageUrl: plain.qrImageUrl,
    expiresAt: plain.expiresAt,
    accountId: plain.accountId,
    attempt: plain.attempt,
    createdAt: plain.createdAt,
    order: plain.order,
  };
}

module.exports = {
  initiateQrPayment,
  getIntentStatus,
  cancelIntent,
  settleFromGatewayEvent,
};
