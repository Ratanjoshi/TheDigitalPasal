"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("order_items");
    if (!table.productVariantId) {
      await queryInterface.addColumn("order_items", "productVariantId", {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "product_variants", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      });
      await queryInterface.addIndex("order_items", ["productVariantId"]);
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable("order_items");
    if (table.productVariantId) {
      await queryInterface.removeColumn("order_items", "productVariantId");
    }
  },
};
