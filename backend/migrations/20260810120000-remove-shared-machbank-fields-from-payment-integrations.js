"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const table = await queryInterface.describeTable("payment_integrations");
    if (table.storeLabel) {
      await queryInterface.removeColumn("payment_integrations", "storeLabel");
    }
    if (table.terminalLabel) {
      await queryInterface.removeColumn("payment_integrations", "terminalLabel");
    }
    if (table.getpayPublicKeyEnc) {
      await queryInterface.removeColumn(
        "payment_integrations",
        "getpayPublicKeyEnc",
      );
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("payment_integrations");
    if (!table.storeLabel) {
      await queryInterface.addColumn("payment_integrations", "storeLabel", {
        type: Sequelize.STRING,
        allowNull: true,
        after: "merchantPostalCode",
      });
    }
    if (!table.terminalLabel) {
      await queryInterface.addColumn("payment_integrations", "terminalLabel", {
        type: Sequelize.STRING,
        allowNull: true,
        after: "storeLabel",
      });
    }
    if (!table.getpayPublicKeyEnc) {
      await queryInterface.addColumn(
        "payment_integrations",
        "getpayPublicKeyEnc",
        {
          type: Sequelize.TEXT,
          allowNull: true,
          after: "npiPrivateKeyEnc",
        },
      );
    }
  },
};
