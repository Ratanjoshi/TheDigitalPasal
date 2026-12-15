"use strict";
require("dotenv").config();
if (process.env.DISABLE_CRON !== "true") {
  require("./utils/media/deleteMediaTimer");
}
require("./helpers/order/cleanup-expired-carts");
require("./helpers/oauth/google-oauth-helper");
require("./helpers/oauth/facebook-oauth-helper");
require("./helpers/oauth/local-oauth-helper");
require("./helpers/passport-helper");
require("./helpers/oauth/apple-oauth-helper");

// package
const express = require("express");
const device = require("express-device");
const helmet = require("helmet");
const path = require("path");
const bodyParser = require("body-parser");
const cors = require("cors");
const crypto = require("crypto");
const morgan = require("morgan");
const session = require("express-session");
const passport = require("passport");
const cookieParser = require("cookie-parser");

// configs
const messageConstants = require("./constants/message-constant");
const setupPath = require("./configs/setup");
const { Sequelize } = require("./models");
const logger = require("./configs/logger");

const morganFormat = ":method :url :status :response-time ms";
const baseUrl = "";

// ─── CORS ────────────────────────────────────────────────────────────────────
// Add your live domain here. Keep localhost entries for local development.
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5171",
  "http://localhost:5173",
  "http://localhost:7001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5171",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:7001",
  "http://192.168.1.200:7001",
  "https://cloth.servecafe.app",
  "https://togssic.yourshousing.com",
  "https://togssic.technirvana.com.np",
];

const app = express();
const server = require("http").createServer(app);

// Resources (images, static files stored in /resources folder)
app.use(
  "/resources",
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: false,
    methods: ["GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  }),
  express.static(path.join(__dirname, "resources")),
);

// Main CORS — only allow listed origins in production
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  morgan(morganFormat, {
    stream: {
      write: (message) => {
        const logObject = {
          method: message.split(" ")[0],
          url: message.split(" ")[1],
          status: message.split(" ")[2],
          responseTime: message.split(" ")[3],
        };
        logger.info(JSON.stringify(logObject));
      },
    },
  }),
);

app.set("trust proxy", 1);

// Device fingerprint
app.use((req, res, next) => {
  const userAgent = req.headers["user-agent"] || "";
  const acceptLanguage = req.headers["accept-language"] || "";
  const connection = req.headers["connection"] || "";
  const ip =
    req.headers["x-forwarded-for"] || req.connection.remoteAddress || "";

  const fingerprint = crypto
    .createHash("sha256")
    .update(userAgent + acceptLanguage + connection + ip)
    .digest("hex");

  req.deviceFingerprint = fingerprint;
  next();
});

app.use(device.capture());
app.use(cookieParser());

// ─── Raw body routes (must come BEFORE bodyParser) ────────────────────────────

// Stripe webhook needs raw body for signature verification
app.use(
  "/api/v1/order/webhook",
  express.raw({ type: "application/json" }),
  require("./api/routes/order-route"),
);

// GitHub deploy webhook needs raw body for signature verification
app.use(
  "/deploy",
  express.raw({ type: "application/json" }),
  require("./deploy"),
);

// ─── Body parsers ─────────────────────────────────────────────────────────────
app.use(bodyParser.json({ limit: "50mb" }));
app.use(
  bodyParser.urlencoded({
    limit: "50mb",
    extended: false,
  }),
);

// ─── Session ──────────────────────────────────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || "nirvana",
    resave: false,
    saveUninitialized: false,
    cookie: {
      // Secure cookies in production (requires HTTPS — cPanel provides this)
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health check — useful to verify the app is running on cPanel
app.get("/health", async (req, res) => {
  try {
    res.status(200).json({ status: "ok", message: "Backend is healthy" });
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(503).json({ status: "error", message: "Backend is unhealthy" });
  }
});

app.use(baseUrl + "/api/v1", require("./api")); // main API

app.use("/setup/", setupPath);

// Public image serving
app.use("/public", express.static(path.join(__dirname, "public")));


// Serve React static assets (JS, CSS, images, audio, fonts, etc.)
app.use("/", express.static(path.join(__dirname, "../admin/web")));

// SPA fallback — only reached when no static file matched
app.use((req, res) => {
  res.header("Cache-Control", "private, no-cache, no-store, must-revalidate");
  res.header("Expires", "-1");
  res.header("Pragma", "no-cache");
  res.sendFile(path.join(__dirname, "../admin/web", "index.html"));
});

// ─── Error handlers ───────────────────────────────────────────────────────────

// 404 handler
app.use((req, res, next) => {
  const err = new Error("Not Found");
  err.status = 404;
  next(err);
});

// Global error handler
app.use((err, req, res, next) => {
  const { message, title } =
    err instanceof Sequelize.ValidationError
      ? {
          message: err.errors?.[0]?.message || "Validation error occurred.",
          title: "Validation Error",
        }
      : {
          message: err.message || "An unknown error occurred.",
          title: err.title || messageConstants.EN.INTERNAL_SERVER_ERROR,
        };
  logger.error(message);

  res.status(err.status || 500).json({
    title,
    message,
    data: [],
  });
});

// ─── Bootstrap integrations ───────────────────────────────────────────────────
const { bootstrapMachbankEmerchant } = require("./integrations/machbank-emerchant/bootstrap");
bootstrapMachbankEmerchant().catch((err) => {
  logger.error(`Machbank bootstrap failed: ${err.message}`);
});

module.exports = { app, server };