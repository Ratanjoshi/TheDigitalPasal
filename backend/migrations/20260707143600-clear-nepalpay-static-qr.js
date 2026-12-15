"use strict";

module.exports = {
  async up(queryInterface) {
    // MySQL UPDATE ... JOIN (Postgres UPDATE ... FROM is not supported)
    await queryInterface.sequelize.query(`
      UPDATE bank_accounts AS ba
      INNER JOIN payment_integrations AS pi
        ON pi.accountId = ba.accountId
      SET ba.staticQrUrl = NULL
      WHERE pi.provider = 'nepalpay'
        AND pi.accountId IS NOT NULL;
    `);
  },

  async down() {
    // Irreversible data cleanup: static QR values cannot be restored.
  },
};
