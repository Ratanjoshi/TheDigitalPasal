"use strict";

/**
 * One-shot nqrws check-txn-status probe.
 *
 * Shared hosting (Passenger/LiteSpeed) often drops long-lived sockets between
 * admin status polls, so the bank COMPLETED event never reaches settle.
 * Each status poll opens a short STOMP session, sends check-txn-status for the
 * pending validationTraceId, and waits briefly for a settlement frame.
 */

const WebSocket = require("ws");
const { URL } = require("url");
const { config } = require("./config");
const { getHttpsAgent } = require("./https-client");
const { parseWsMessage } = require("./parse-ws-event");
const { encodeFrame, decodeFrames } = require("./stomp");
const { resolveWsApiToken, canEncryptWsToken } = require("./crypto/encrypt-ws-token");
const logger = require("../../configs/logger");

const SUBSCRIBE_DESTINATION = "/user/nqrws/check-txn-status";
const SEND_DESTINATION = "/nqrws/check-txn-status";
const DEFAULT_TIMEOUT_MS = 4000;

function probeCheckTxnStatus(requestId, options = {}) {
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const merchantId = options.merchantId || config.wsMerchantId;

  if (!config.enabled || !requestId) {
    return Promise.resolve(null);
  }
  if (!config.apiToken || !config.wsUsername || !merchantId) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    let stompConnected = false;
    let socket;

    const finish = (event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        socket?.removeAllListeners();
        socket?.close();
      } catch (_) {
        /* ignore */
      }
      resolve(event || null);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    const wsOptions = {
      headers: { Authorization: `Bearer ${config.apiToken}` },
    };
    const tlsAgent = getHttpsAgent();
    if (tlsAgent) wsOptions.agent = tlsAgent;

    try {
      socket = new WebSocket(config.wsUrl, wsOptions);
    } catch (err) {
      logger.warn(`nqrws probe connect failed: ${err.message}`);
      finish(null);
      return;
    }

    socket.on("open", () => {
      let host = "";
      try {
        host = new URL(config.wsUrl).host;
      } catch {
        host = "";
      }
      socket.send(
        encodeFrame("CONNECT", {
          "accept-version": "1.1,1.2",
          "heart-beat": "0,0",
          ...(host ? { host } : {}),
        }),
      );
    });

    socket.on("message", (buf) => {
      let frames;
      try {
        frames = decodeFrames(buf);
      } catch {
        return;
      }
      for (const frame of frames) {
        if (frame.command === "CONNECTED" && !stompConnected) {
          stompConnected = true;
          socket.send(
            encodeFrame("SUBSCRIBE", {
              id: "sub-nqrws-probe",
              destination: SUBSCRIBE_DESTINATION,
              ack: "auto",
            }),
          );
          if (!canEncryptWsToken()) {
            logger.warn("nqrws probe: getpay public key missing — plaintext api_token");
          }
          const body = JSON.stringify({
            merchant_id: merchantId,
            request_id: String(requestId),
            username: config.wsUsername,
            api_token: resolveWsApiToken(config.apiToken),
          });
          socket.send(
            encodeFrame(
              "SEND",
              {
                destination: SEND_DESTINATION,
                "content-type": "application/json",
                "content-length": Buffer.byteLength(body),
              },
              body,
            ),
          );
          continue;
        }

        if (frame.command !== "MESSAGE" || !frame.body) continue;
        const event = parseWsMessage(frame.body);
        if (!event || event.type === "control" || event.type === "error") continue;
        if (
          event.requestId &&
          String(event.requestId) !== String(requestId)
        ) {
          continue;
        }
        if (event.status === "paid" || event.status === "failed") {
          finish(event);
        }
      }
    });

    socket.on("error", (err) => {
      logger.warn(`nqrws probe error: ${err.message}`);
      finish(null);
    });

    socket.on("close", () => {
      finish(null);
    });
  });
}

module.exports = { probeCheckTxnStatus };
