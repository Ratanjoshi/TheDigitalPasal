require("dotenv").config();

module.exports = {
  development: {
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || "mysql",
    // Local MySQL 8 (caching_sha2_password) without TLS: opt in via .env
    ...(process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === "true" && {
      dialectOptions: { allowPublicKeyRetrieval: true },
    }),
  },
  test: {
    username: process.env.STAGING_DB_USER,
    password: process.env.STAGING_DB_PASSWORD,
    database: process.env.STAGING_DB_NAME,
    host: process.env.STAGING_DB_HOST || "my-mysql",
    dialect: "mysql",
  },
  production: {
    username: process.env.PROD_DB_USER,
    password: process.env.PROD_DB_PASSWORD,
    database: process.env.PROD_DB_NAME,
    host: process.env.PROD_DB_HOST,
    dialect: process.env.PROD_DB_DIALECT || "mysql",
    logging: false,
    pool: { max: 3, min: 0, acquire: 30000, idle: 10000 },
  },
};
