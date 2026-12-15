"use strict";

const crypto = require("crypto");
const { config } = require("../config");
const logger = require("../../../configs/logger");

/** Encrypt nqrws api_token with the GetPay public key (RSA PKCS1). */

let cachedKey = null;
let cachedKeyError = null;

function resetWsTokenKey() {
  cachedKey = null;
  cachedKeyError = null;
}

function loadPublicKey() {
  if (cachedKey || cachedKeyError) {
    return cachedKey;
  }
  const pem = config.getpayPublicKey;
  if (!pem) {
    cachedKeyError = new Error("getpay public key not configured");
    return null;
  }
  try {
    cachedKey = crypto.createPublicKey(pem);
  } catch (err) {
    cachedKeyError = err;
    cachedKey = null;
  }
  return cachedKey;
}

function canEncryptWsToken() {
  return Boolean(loadPublicKey());
}

function encryptWsToken(token) {
  const key = loadPublicKey();
  if (!key) {
    throw new Error(
      `getpay public key invalid or missing: ${cachedKeyError?.message || "unknown"}`,
    );
  }
  return crypto
    .publicEncrypt(
      { key, padding: crypto.constants.RSA_PKCS1_PADDING },
      Buffer.from(token, "utf8"),
    )
    .toString("base64");
}

function resolveWsApiToken(token) {
  if (!token) return token;
  if (!canEncryptWsToken()) {
    logger.warn(
      "[Machbank] nqrws api_token sent in plaintext — set MACHBANK_GETPAY_PUBLIC_KEY or MACHBANK_GETPAY_PUBLIC_KEY_PATH",
    );
    return token;
  }
  return encryptWsToken(token);
}

function assertWsTokenKeyUsable() {
  if (canEncryptWsToken()) return true;
  logger.error(
    "[Machbank] getpay public key missing or invalid — set MACHBANK_GETPAY_PUBLIC_KEY or MACHBANK_GETPAY_PUBLIC_KEY_PATH in .env",
  );
  return false;
}

module.exports = {
  encryptWsToken,
  resolveWsApiToken,
  canEncryptWsToken,
  assertWsTokenKeyUsable,
  resetWsTokenKey,
};
