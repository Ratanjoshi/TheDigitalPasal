"use strict";

const { config, assertEnabledConfig, refreshMachbankConfig } = require("./config");
const { registerMachbankWebSocketHandler } = require("./ws-lifecycle");
const paymentIntentService = require("../../api/services/payment-intent-service");
const { expirePaymentIntentsJob } = require("../../jobs/expire-payment-intents");
const logger = require("../../configs/logger");

async function bootstrapMachbankEmerchant() {
  // Merchant credentials come only from the active NepalPay admin modal (DB).
  await refreshMachbankConfig();

  if (!config.enabled) {
    logger.info(
      "Machbank eMerchant disabled — configure an active NepalPay integration in admin",
    );
    return;
  }

  try {
    assertEnabledConfig();
  } catch (err) {
    const code = err.code || "CONFIG_INVALID";
    logger.error(`Machbank config invalid (${code})`);
    return;
  }

  registerMachbankWebSocketHandler((event) =>
    paymentIntentService.settleFromGatewayEvent(event),
  );

  try {
    const {
      assertWsTokenKeyUsable,
    } = require("./crypto/encrypt-ws-token");
    assertWsTokenKeyUsable();
  } catch (err) {
    logger.error(`[Machbank] nqrws token key check failed: ${err.message}`);
  }

  expirePaymentIntentsJob.start();

  // Re-open nqrws after deploy/restart if a cashier still has a pending QR up.
  const { syncMachbankWebSocket } = require("./ws-lifecycle");
  await syncMachbankWebSocket();

  logger.info(
    `Machbank eMerchant ready (nqrws STOMP merchant_id=${config.wsMerchantId || "?"}; opens while pending QR intents exist)`,
  );
}

module.exports = { bootstrapMachbankEmerchant };
