"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "orders",
      {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        tableId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: {
            model: "tables",
            key: "id",
          },
          onDelete: "SET NULL",
        },
        customerId: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: {
            model: "customers",
            key: "id",
          },
          onDelete: "SET NULL",
        },
        sessionId: {
          type: Sequelize.UUID,
          allowNull: true,
          onDelete: "SET NULL",
        },
        status: {
          type: Sequelize.ENUM(
            "pending",
            "preparing",
            "prepared",
            "completed",
            "cancelled",
          ),
          defaultValue: "pending",
        },
        paymentStatus: {
          type: Sequelize.ENUM("pending", "paid", "failed", "partially_paid"),
          defaultValue: "pending",
        },
        paymentMethods: {
          type: Sequelize.JSON,
          allowNull: true,
        },
        saleType: {
          type: Sequelize.ENUM("in_store", "pickup"),
          allowNull: false,
          defaultValue: "in_store",
        },
        isGuestOrder: {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
        },
        orderNumber: {
          type: Sequelize.UUID,
          unique: true,
          defaultValue: Sequelize.UUIDV4,
        },
        totalAmount: {
          type: Sequelize.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0.0,
        },
        payableAmount: {
          type: Sequelize.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0.0,
        },
        saleNote: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        estimatedTime: {
          type: Sequelize.INTEGER,
          allowNull: true,
        },
        saleDate: {
          type: Sequelize.DATE,
          allowNull: false,
        },
        saleCompletedAt: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        customerName: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        createdAt: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        },
        updatedAt: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal(
            "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
          ),
        },
      },
      {
        indexes: [
          { fields: ["customerId"], name: "orders_customerId_idx" },
          { fields: ["tableId"], name: "orders_tableId_idx" },
          { fields: ["sessionId"], name: "orders_sessionId_idx" },
          {
            fields: ["orderNumber"],
            unique: true,
            name: "orders_orderNumber_unique",
          },
          { fields: ["status"], name: "orders_status_idx" },
          {
            fields: ["tableId", "sessionId"],
            name: "orders_tableId_sessionId_idx",
          },
        ],
      },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("orders");
  },
};
