const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class StockMovement extends Model {
    static associate(models) {
      StockMovement.belongsTo(models.productModel, {
        foreignKey: "productId",
        as: "product",
      });
      StockMovement.belongsTo(models.productVariantModel, {
        foreignKey: "productVariantId",
        as: "variant",
      });
      StockMovement.belongsTo(models.userModel, {
        foreignKey: "userId",
        as: "user",
      });
      StockMovement.belongsTo(models.orderModel, {
        foreignKey: "orderId",
        as: "order",
      });
    }
  }

  StockMovement.init(
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      productVariantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM(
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
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quantityChange: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quantityAfter: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      note: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "StockMovement",
      tableName: "stock_movements",
      timestamps: true,
      indexes: [
        { fields: ["productId"] },
        { fields: ["productVariantId"] },
        { fields: ["type"] },
        { fields: ["createdAt"] },
      ],
    },
  );

  return StockMovement;
};
