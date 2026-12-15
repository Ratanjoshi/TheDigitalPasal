"use strict";

const fs = require("fs");
const path = require("path");
const { isProduction } = require("../../utils/app-env");
const {
  CONFIG_CODES,
  MachbankConfigError,
  logMachbankIssue,
} = require("./errors");

/** Read env var; empty → undefined. */
function env(name) {
  const value = process.env[name];
  if (value === undefined || value === "") {
    return undefined;
  }
  return value.trim();
}

function envInt(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") {
    return fallback;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function resolvePath(p) {
  if (!p) return undefined;
  return path.isAbsolute(p) ? p : path.resolve(process.cwd(), p);
}

/**
 * Load GetPay/NCHL platform public key from env.
 * Prefer MACHBANK_GETPAY_PUBLIC_KEY (inline PEM; use \n for newlines),
 * else MACHBANK_GETPAY_PUBLIC_KEY_PATH file.
 */
function loadGetpayPublicKeyFromEnv() {
  const inline = env("MACHBANK_GETPAY_PUBLIC_KEY");
  if (inline) {
    const pem = inline.includes("\\n") ? inline.replace(/\\n/g, "\n") : inline;
    if (pem.includes("BEGIN PUBLIC KEY")) return pem;
  }
  const keyPath = resolvePath(env("MACHBANK_GETPAY_PUBLIC_KEY_PATH"));
  if (keyPath && fs.existsSync(keyPath)) {
    const pem = fs.readFileSync(keyPath, "utf8");
    if (pem.includes("BEGIN PUBLIC KEY")) return pem;
  }
  return undefined;
}

/**
 * Fixed Machbank platform endpoints / NPR currency.
 * Merchant identity and secrets come from the admin NepalPay modal (DB).
 * Store/terminal labels + GetPay public key come from .env (shared platform values).
 */
const PLATFORM = {
  baseUrl: "https://emerchant.machbank.com",
  qrGenerateUrl: "https://emerchant.machbank.com/qr/generateQR",
  wsUrl: "wss://emerchant.machbank.com/nqrws",
  currency: "524",
  currencyCode: 524,
};

/**
 * Infrastructure-only config from .env (certs + shared labels + tuning).
 * Per-merchant credentials come only from payment_integrations.
 */
function buildInfrastructureConfig() {
  return {
    enabled: false,
    source: "none",

    baseUrl: PLATFORM.baseUrl,
    qrGenerateUrl: PLATFORM.qrGenerateUrl,
    qrInquiryUrl: `${PLATFORM.baseUrl}/qr/transactionStatus`,
    wsUrl: PLATFORM.wsUrl,
    currency: PLATFORM.currency,
    currencyCode: PLATFORM.currencyCode,
    storeLabel: env("MACHBANK_STORE_LABEL"),
    terminalLabel: env("MACHBANK_TERMINAL_LABEL"),
    qrRequestImage: true,

    bankMid: undefined,
    merchantCode: undefined,
    merchantName: undefined,
    acquirerId: undefined,
    mcc: undefined,
    merchantCity: undefined,
    merchantPostalCode: undefined,
    npiUserId: undefined,
    username: undefined,
    password: undefined,
    wsUsername: undefined,
    wsMerchantId: undefined,
    apiToken: undefined,
    qrPrivateKey: undefined,
    getpayPublicKey: loadGetpayPublicKeyFromEnv(),

    pfxPath: env("MACHBANK_PFX_PATH"),
    pfxPassphrase: env("MACHBANK_PFX_PASSPHRASE"),

    requireGetpaySignature:
      process.env.MACHBANK_REQUIRE_GETPAY_SIGNATURE !== "false",
    wsStrictParse: process.env.MACHBANK_WS_STRICT_PARSE !== "false",
    wsDebugLog: process.env.MACHBANK_WS_DEBUG_LOG === "true",

    qrExpirySeconds: envInt("MACHBANK_QR_EXPIRY_SECONDS", 300),
    httpTimeoutMs: envInt("MACHBANK_HTTP_TIMEOUT_MS", 15000),
    wsReconnectMaxMs: envInt("MACHBANK_WS_RECONNECT_MAX_MS", 60000),
    wsHeartbeatMs: envInt("MACHBANK_WS_HEARTBEAT_MS", 30000),
  };
}

const config = buildInfrastructureConfig();

function hasInlineQrPrivateKey() {
  return (
    typeof config.qrPrivateKey === "string" &&
    config.qrPrivateKey.trim().length > 0
  );
}

/** Merchant fields that must come from the active NepalPay integration row. */
const REQUIRED_MERCHANT_FIELDS = [
  "bankMid",
  "merchantCode",
  "merchantName",
  "acquirerId",
  "mcc",
  "merchantCity",
  "merchantPostalCode",
  "npiUserId",
  "username",
  "password",
  "wsUsername",
  "apiToken",
];

/** Shared platform fields that must come from .env. */
const REQUIRED_ENV_FIELDS = ["storeLabel", "terminalLabel"];

function assertEnabledConfig() {
  if (!config.enabled) return;

  if (config.source !== "db") {
    logMachbankIssue(
      "NepalPay is enabled only when an active integration exists in the admin modal",
      {},
    );
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  const missingMerchant = REQUIRED_MERCHANT_FIELDS.filter((key) => {
    const value = config[key];
    return value === undefined || value === null || value === "";
  });
  if (missingMerchant.length) {
    logMachbankIssue(`missing merchant fields from NepalPay modal`, {
      keys: missingMerchant,
    });
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  const missingEnv = REQUIRED_ENV_FIELDS.filter((key) => {
    const value = config[key];
    return value === undefined || value === null || value === "";
  });
  if (missingEnv.length) {
    logMachbankIssue(
      `missing shared Machbank fields from .env (MACHBANK_STORE_LABEL / MACHBANK_TERMINAL_LABEL)`,
      { keys: missingEnv },
    );
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  if (!hasInlineQrPrivateKey()) {
    logMachbankIssue(
      "NPI private key missing from NepalPay modal (npiPrivateKey)",
      {},
    );
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  if (
    !config.getpayPublicKey ||
    (typeof config.getpayPublicKey === "string" &&
      !config.getpayPublicKey.includes("BEGIN PUBLIC KEY"))
  ) {
    logMachbankIssue(
      "getpay public key missing — set MACHBANK_GETPAY_PUBLIC_KEY or MACHBANK_GETPAY_PUBLIC_KEY_PATH",
      {},
    );
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  if (!config.pfxPath || !fs.existsSync(path.resolve(config.pfxPath))) {
    logMachbankIssue(
      "pfx file missing (MACHBANK_PFX_PATH) — still required for mTLS to emerchant.machbank.com",
      {},
    );
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  if (!config.pfxPassphrase) {
    logMachbankIssue("MACHBANK_PFX_PASSPHRASE required", {});
    throw new MachbankConfigError(CONFIG_CODES.INVALID_ENV);
  }

  if (!config.requireGetpaySignature) {
    console.warn(
      "[Machbank] MACHBANK_REQUIRE_GETPAY_SIGNATURE=false — unsigned payment events may settle. Not recommended for production.",
    );
  }

  if (config.wsDebugLog && isProduction()) {
    console.warn(
      "[Machbank] MACHBANK_WS_DEBUG_LOG=true in production — redacted nqrws payloads will be logged.",
    );
  }
}

/**
 * Load merchant credentials from the active NepalPay integration only.
 * Store/terminal + GetPay public key stay on infrastructure config (.env).
 */
async function refreshMachbankConfig() {
  const logger = require("../../configs/logger");

  const resetCaches = () => {
    try {
      require("./https-client").resetHttpsAgent();
    } catch (_) {
      /* not loaded yet */
    }
    try {
      require("./crypto/encrypt-ws-token").resetWsTokenKey();
    } catch (_) {
      /* not loaded yet */
    }
  };

  const clearMerchant = () => {
    Object.assign(config, buildInfrastructureConfig());
    resetCaches();
  };

  let row = null;
  try {
    const { paymentIntegrationModel } = require("../../models");
    row = await paymentIntegrationModel.findOne({
      where: { isActive: true, enabled: true, provider: "nepalpay" },
      attributes: {
        include: ["passwordEnc", "webhookTokenEnc", "npiPrivateKeyEnc"],
      },
      order: [["updatedAt", "DESC"]],
    });
  } catch (err) {
    logger.error(
      `[Machbank] could not load active payment integration (${err.message})`,
    );
    clearMerchant();
    return null;
  }

  if (!row) {
    clearMerchant();
    logger.info(
      "[Machbank] no active NepalPay integration — dynamic QR disabled until configured in admin",
    );
    return null;
  }

  try {
    const { decrypt } = require("./crypto/secret-box");
    const password = decrypt(row.passwordEnc);
    const webhookToken = decrypt(row.webhookTokenEnc);
    const npiPrivateKey = decrypt(row.npiPrivateKeyEnc);

    const merchantId = String(row.merchantId || "").trim();
    const username = String(row.username || "").trim();
    const npiUsername = String(row.npiUsername || "").trim();

    Object.assign(config, buildInfrastructureConfig(), {
      enabled: true,
      source: "db",
      bankMid: merchantId || undefined,
      merchantCode: String(row.merchantCode || merchantId || "").trim() || undefined,
      mcc: String(row.merchantCategoryCode || "").trim() || undefined,
      merchantName: String(row.merchantName || "").trim() || undefined,
      acquirerId: String(row.acquirerId || "").trim() || undefined,
      merchantCity: String(row.merchantCity || "").trim() || undefined,
      merchantPostalCode:
        String(row.merchantPostalCode || "").trim() || undefined,
      npiUserId: npiUsername || undefined,
      username: username || undefined,
      password: password || undefined,
      wsUsername: username || undefined,
      wsMerchantId: merchantId || undefined,
      apiToken: webhookToken || undefined,
      qrPrivateKey: npiPrivateKey || undefined,
    });

    resetCaches();
    logger.info(
      `[Machbank] active payment integration loaded (id=${row.id}, source=db, mid=${merchantId})`,
    );
    return row.id;
  } catch (err) {
    logger.error(
      `[Machbank] failed to apply active integration #${row.id} (${err.message})`,
    );
    clearMerchant();
    return null;
  }
}

module.exports = {
  config,
  assertEnabledConfig,
  refreshMachbankConfig,
  buildInfrastructureConfig,
  /** @deprecated use buildInfrastructureConfig — kept for diagnose scripts */
  buildConfigFromEnv: buildInfrastructureConfig,
  hasInlineQrPrivateKey,
  loadGetpayPublicKeyFromEnv,
  env,
  PLATFORM,
};
