const { Model, DataTypes, Sequelize } = require("sequelize");

module.exports = (sequelize) => {
  class Order extends Model {
    static associate(models) {
      Order.belongsTo(models.customerModel, {
        foreignKey: "customerId",
        as: "customer",
        onDelete: "SET NULL",
      });

      Order.hasMany(models.orderItemModel, {
        foreignKey: "orderId",
        as: "orderItems",
        onDelete: "CASCADE",
      });

      Order.belongsTo(models.tableModel, {
        foreignKey: "tableId",
        as: "table",
        onDelete: "SET NULL",
      });

      Order.hasMany(models.kotModel, {
        foreignKey: "orderId",
        as: "kots",
        onDelete: "CASCADE",
      });

      Order.hasMany(models.revenueModel, {
        foreignKey: "orderId",
        as: "revenues",
        onDelete: "CASCADE",
      });
    }
  }

  Order.init(
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      tableId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      sessionId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
          "pending",
          "preparing",
          "prepared",
          "completed",
          "cancelled",
        ),
        defaultValue: "pending",
      },
      paymentStatus: {
        type: DataTypes.ENUM("pending", "paid", "failed", "partially_paid"),
        defaultValue: "pending",
      },
      paymentMethods: {
        type: DataTypes.JSON,
        allowNull: true, // Null for unpaid orders, e.g., ["cash", "online"] after checkout
      },
      saleType: {
        type: DataTypes.ENUM("in_store", "pickup"),
        allowNull: false,
        defaultValue: "in_store",
      },
      isGuestOrder: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      orderNumber: {
        type: DataTypes.UUID,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },
      totalAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.0,
      },
      payableAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.0,
      },
      saleNote: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      estimatedTime: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      saleDate: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      saleCompletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      customerName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Order",
      tableName: "orders",
      timestamps: true,
      indexes: [
        { fields: ["customerId"] },
        { fields: ["tableId"] },
        { fields: ["sessionId"] },
        { fields: ["orderNumber"] },
        { fields: ["status"] },
        { fields: ["tableId", "sessionId"] },
      ],
    },
  );

  return Order;
};
