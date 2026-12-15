"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("payment_integrations");
    if (!table.getpayPublicKeyEnc) {
      await queryInterface.addColumn("payment_integrations", "getpayPublicKeyEnc", {
        type: Sequelize.TEXT,
        allowNull: true,
        after: "npiPrivateKeyEnc",
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable("payment_integrations");
    if (table.getpayPublicKeyEnc) {
      await queryInterface.removeColumn(
        "payment_integrations",
        "getpayPublicKeyEnc",
      );
    }
  },
};
