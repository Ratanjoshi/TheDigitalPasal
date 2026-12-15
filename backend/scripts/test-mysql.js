"use strict";

/**
 * Minimal MySQL test — no Sequelize, no models.
 * node scripts/test-mysql.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const mysql = require("mysql2");

const conn = mysql.createConnection({
  host: process.env.PROD_DB_HOST || "localhost",
  user: process.env.PROD_DB_USER,
  password: process.env.PROD_DB_PASSWORD,
  database: process.env.PROD_DB_NAME,
});

conn.connect((err) => {
  if (err) {
    console.error("MySQL connect failed:", err.message);
    process.exit(1);
  }
  console.log("MySQL connected OK");
  conn.query("SELECT COUNT(*) AS n FROM users", (e, rows) => {
    if (e) console.error("Query failed:", e.message);
    else console.log("users count:", rows[0].n);
    conn.end();
    console.log("Done");
  });
});
