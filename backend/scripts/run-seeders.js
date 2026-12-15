"use strict";

/**
 * Run Sequelize seeders without sequelize-cli / npx.
 * Usage:
 *   NODE_ENV=production node scripts/run-seeders.js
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
    CREATE TABLE IF NOT EXISTS SequelizeSeeders (
      name VARCHAR(255) NOT NULL PRIMARY KEY
    ) ENGINE=InnoDB
  `);

  const [rows] = await sequelize.query("SELECT name FROM SequelizeSeeders");
  const done = new Set(rows.map((r) => r.name));

  const seedersDir = path.join(__dirname, "../seeders");
  const files = fs
    .readdirSync(seedersDir)
    .filter((f) => f.endsWith(".js"))
    .sort();

  const queryInterface = sequelize.getQueryInterface();

  for (const file of files) {
    if (done.has(file)) {
      console.log(`skip  ${file}`);
      continue;
    }
    console.log(`run   ${file}`);
    const seeder = require(path.join(seedersDir, file));
    await seeder.up(queryInterface, Sequelize);
    await sequelize.query("INSERT INTO SequelizeSeeders (name) VALUES (?)", {
      replacements: [file],
    });
    console.log(`done  ${file}`);
  }

  await sequelize.close();
  console.log("Seeders complete");
}

main().catch((err) => {
  console.error("Seeder failed:", err.message);
  process.exit(1);
});
