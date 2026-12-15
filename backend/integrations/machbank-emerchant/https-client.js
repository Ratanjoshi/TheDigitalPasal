"use strict";

const fs = require("fs");
const path = require("path");
const https = require("https");
const axios = require("axios");
const { config } = require("./config");

let cachedAgent;

/** Clear the cached mTLS agent so the next call rebuilds it from current config. */
function resetHttpsAgent() {
  cachedAgent = undefined;
}

function resolvePfxPath() {
  if (!config.pfxPath) return null;
  return path.isAbsolute(config.pfxPath)
    ? config.pfxPath
    : path.resolve(process.cwd(), config.pfxPath);
}

function getHttpsAgent() {
  if (cachedAgent) return cachedAgent;
  const pfxPath = resolvePfxPath();
  if (!pfxPath || !fs.existsSync(pfxPath)) return undefined;

  cachedAgent = new https.Agent({
    pfx: fs.readFileSync(pfxPath),
    passphrase: config.pfxPassphrase,
    rejectUnauthorized: false,
  });
  return cachedAgent;
}

/**
 * NCHL generateQR uses Basic auth per official docs.
 * WebSocket / other calls may still use Bearer where configured.
 */
function createMachbankClient(options = {}) {
  const { useBearer = true } = options;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (useBearer && config.apiToken) {
    headers.Authorization = `Bearer ${config.apiToken}`;
  }

  return axios.create({
    timeout: config.httpTimeoutMs,
    httpsAgent: getHttpsAgent(),
    auth:
      config.username && config.password
        ? { username: config.username, password: config.password }
        : undefined,
    headers,
  });
}

module.exports = { createMachbankClient, getHttpsAgent, resetHttpsAgent };
