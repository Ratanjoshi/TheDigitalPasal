"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const products = await queryInterface.describeTable("products");
    if (!products.barcode) {
      await queryInterface.addColumn("products", "barcode", {
        type: Sequelize.STRING(64),
        allowNull: true,
        unique: true,
      });
    }

    const variants = await queryInterface.describeTable("product_variants");
    if (!variants.barcode) {
      await queryInterface.addColumn("product_variants", "barcode", {
        type: Sequelize.STRING(64),
        allowNull: true,
        unique: true,
      });
    }
  },

  async down(queryInterface) {
    const products = await queryInterface.describeTable("products");
    if (products.barcode) {
      await queryInterface.removeColumn("products", "barcode");
    }
    const variants = await queryInterface.describeTable("product_variants");
    if (variants.barcode) {
      await queryInterface.removeColumn("product_variants", "barcode");
    }
  },
};
