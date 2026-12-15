"use strict";

/**
 * Generate MySQL import file for hosts where Node.js aborts (CloudLinux).
 * Run locally: node scripts/generate-import-sql.js
 * Output: schema/cpanel-import.sql
 */
const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");

const outDir = path.join(__dirname, "../schema");
const outFile = path.join(outDir, "cpanel-import.sql");

const sequelize = new Sequelize("servecaf_clothing", "u", "p", {
  dialect: "mysql",
  logging: false,
});

const statements = [];

sequelize.query = async function (q) {
  if (typeof q === "string") statements.push(q);
  else if (q && q.query) statements.push(q.query);
  return [[], []];
};

const queryInterface = sequelize.getQueryInterface();

function q(sql) {
  statements.push(sql);
}

async function runMigrations() {
  q("SET NAMES utf8mb4;");
  q("SET FOREIGN_KEY_CHECKS = 0;");

  q(`CREATE TABLE IF NOT EXISTS \`SequelizeMeta\` (
  \`name\` VARCHAR(255) NOT NULL PRIMARY KEY
) ENGINE=InnoDB;`);

  const migrationsDir = path.join(__dirname, "../migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".js"))
    .sort();

  for (const file of files) {
    const migration = require(path.join(migrationsDir, file));
    await migration.up(queryInterface, Sequelize);
    q(`INSERT INTO \`SequelizeMeta\` (\`name\`) VALUES ('${file}');`);
  }
}

async function runSeeders() {
  q(`CREATE TABLE IF NOT EXISTS \`SequelizeSeeders\` (
  \`name\` VARCHAR(255) NOT NULL PRIMARY KEY
) ENGINE=InnoDB;`);

  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  // Roles first (demo-user seeder references roleId 5/6 but only 2 roles exist — use 1 and 2)
  q(`INSERT INTO \`roles\` (\`title\`, \`roleType\`, \`createdAt\`, \`updatedAt\`) VALUES
('Super Admin', 'developer', '${now}', '${now}'),
('Admin', 'admin', '${now}', '${now}');`);
  q(
    "INSERT INTO `SequelizeSeeders` (`name`) VALUES ('20240516054716-demo-roles.js');",
  );

  const password =
    "$2a$12$ecaL3fmZFsQmCzj.v73LDe3STxMyhBk0EJWOX2mNcf224hgj5mROe";
  q(`INSERT INTO \`users\` (\`username\`, \`password\`, \`firstName\`, \`lastName\`, \`email\`, \`mobileNo\`, \`mobilePrefix\`, \`roleId\`, \`createdAt\`, \`updatedAt\`) VALUES
('superadmin', '${password}', 'Super', 'admin', 'superadmin@technirvana.com.np', '9800000000', '+977', 1, '${now}', '${now}'),
('admin', '${password}', 'Admin', 'User', 'admin@technirvana.com.np', '9800000001', '+977', 2, '${now}', '${now}');`);
  q(
    "INSERT INTO `SequelizeSeeders` (`name`) VALUES ('20240516054645-demo-user.js');",
  );
}

async function main() {
  await runMigrations();
  await runSeeders();
  q("SET FOREIGN_KEY_CHECKS = 1;");

  fs.mkdirSync(outDir, { recursive: true });

  const header = `-- nirvana-clothing schema + seed data
-- Import via cPanel phpMyAdmin -> servecaf_clothing -> Import
-- Generated: ${new Date().toISOString()}
-- Default login: superadmin / admin  (password: check with your team — bcrypt hash in seeders)

`;

  const body = statements
    .map((s) => (s.trim().endsWith(";") ? s.trim() : s.trim() + ";"))
    .map((s) =>
      s
        .replace(/\bDEFAULT true\b/g, "DEFAULT 1")
        .replace(/\bDEFAULT false\b/g, "DEFAULT 0")
        .replace(
          /^INSERT INTO `SequelizeMeta`/gm,
          "INSERT IGNORE INTO `SequelizeMeta`",
        )
        .replace(
          /^INSERT INTO `SequelizeSeeders`/gm,
          "INSERT IGNORE INTO `SequelizeSeeders`",
        )
        .replace(
          /ALTER TABLE `([^`]+)` ADD INDEX `([^`]+)` \(([^)]+)\);/g,
          "CREATE INDEX IF NOT EXISTS `$2` ON `$1` ($3);",
        ),
    )
    .join("\n\n");

  fs.writeFileSync(outFile, header + body + "\n");
  console.log(`Wrote ${statements.length} statements to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
