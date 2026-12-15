"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("payment_integrations", "storeLabel", {
      type: Sequelize.STRING,
      allowNull: true,
      after: "merchantPostalCode",
    });
    await queryInterface.addColumn("payment_integrations", "terminalLabel", {
      type: Sequelize.STRING,
      allowNull: true,
      after: "storeLabel",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("payment_integrations", "terminalLabel");
    await queryInterface.removeColumn("payment_integrations", "storeLabel");
  },
};
