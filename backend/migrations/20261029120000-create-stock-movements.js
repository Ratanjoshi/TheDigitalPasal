"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("stock_movements", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "products", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      productVariantId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "product_variants", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      type: {
        type: Sequelize.ENUM(
          "received",
          "returned",
          "damaged",
          "shrinkage",
          "recount",
          "sold",
        ),
        allowNull: false,
      },
      quantityBefore: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      quantityChange: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      quantityAfter: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      note: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      orderId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "orders", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex("stock_movements", ["productId"]);
    await queryInterface.addIndex("stock_movements", ["productVariantId"]);
    await queryInterface.addIndex("stock_movements", ["type"]);
    await queryInterface.addIndex("stock_movements", ["createdAt"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("stock_movements");
  },
};
