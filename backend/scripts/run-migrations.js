"use strict";

/**
 * Run Sequelize migrations without sequelize-cli / npx.
 * Usage (on server or locally with .env pointing at the DB):
 *   NODE_ENV=production node scripts/run-migrations.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");

const env = process.env.NODE_ENV || "production";
const config = require("../configs/db-config")[env];

if (!config?.database) {
  console.error(`No database config for NODE_ENV=${env}`);
  process.exit(1);
}

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config,
);

async function main() {
  await sequelize.authenticate();
  console.log("DB connected");

  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS SequelizeMeta (
      name VARCHAR(255) NOT NULL PRIMARY KEY
    ) ENGINE=InnoDB
  `);

  const [rows] = await sequelize.query("SELECT name FROM SequelizeMeta");
  const done = new Set(rows.map((r) => r.name));

  const migrationsDir = path.join(__dirname, "../migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".js"))
    .sort();

  const queryInterface = sequelize.getQueryInterface();

  for (const file of files) {
    if (done.has(file)) {
      console.log(`skip  ${file}`);
      continue;
    }
    console.log(`run   ${file}`);
    const migration = require(path.join(migrationsDir, file));
    await migration.up(queryInterface, Sequelize);
    await sequelize.query("INSERT INTO SequelizeMeta (name) VALUES (?)", {
      replacements: [file],
    });
    console.log(`done  ${file}`);
  }

  await sequelize.close();
  console.log("Migrations complete");
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
