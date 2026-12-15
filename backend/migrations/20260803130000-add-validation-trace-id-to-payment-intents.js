"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("payment_intents");
    if (!table.validationTraceId) {
      await queryInterface.addColumn("payment_intents", "validationTraceId", {
        type: Sequelize.STRING(64),
        allowNull: true,
        after: "merchantTxnRef",
      });
      await queryInterface.addIndex("payment_intents", ["validationTraceId"], {
        name: "payment_intents_validation_trace_id",
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable("payment_intents");
    if (table.validationTraceId) {
      await queryInterface.removeIndex(
        "payment_intents",
        "payment_intents_validation_trace_id",
      );
      await queryInterface.removeColumn("payment_intents", "validationTraceId");
    }
  },
};
