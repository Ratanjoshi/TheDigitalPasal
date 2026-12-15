const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Revenue extends Model {
    static associate(models) {
      Revenue.belongsTo(models.customerModel, {
        foreignKey: "customerId",
        as: "customer",
        onDelete: "SET NULL",
      });

      Revenue.belongsTo(models.userModel, {
        foreignKey: "userId",
        as: "user",
      });

      Revenue.belongsTo(models.accountModel, {
        foreignKey: "accountId",
        as: "account",
      });

      Revenue.belongsTo(models.orderModel, {
        foreignKey: "orderId",
        as: "order",
        onDelete: "CASCADE",
      });

      Revenue.belongsTo(models.paymentIntentModel, {
        foreignKey: "paymentIntentId",
        as: "paymentIntent",
        onDelete: "SET NULL",
      });
    }
  }

  Revenue.init(
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "orders", key: "id" },
      },
      cash_or_credit: {
        type: DataTypes.ENUM("cash", "credit"),
        defaultValue: "cash",
      },
      paymentMethod: {
        type: DataTypes.ENUM("cash", "card", "online", "cheque"),
        defaultValue: "cash",
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.0,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      accountId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      paymentIntentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      gatewayReference: {
        type: DataTypes.STRING(128),
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Revenue",
      tableName: "revenues",
      timestamps: true,
      indexes: [
        { fields: ["accountId"] },
        { fields: ["customerId"] },
        { fields: ["orderId"] },
      ],
    },
  );

  Revenue.addHook("afterCreate", async (revenue, options) => {
    try {
      if (!revenue.accountId) {
        throw new Error("accountId is required for revenue");
      }

      const account = await revenue.getAccount({
        transaction: options.transaction,
      });

      if (!account) {
        throw new Error(
          `Associated account not found for accountId: ${revenue.accountId}`,
        );
      }

      const newBalance =
        Number(account.currentBalance) + Number(revenue.amount);

      await account.update(
        {
          currentBalance: newBalance,
        },
        { transaction: options.transaction },
      );
    } catch (error) {
      console.error(
        `[Revenue Hook] Error in afterCreate for revenue ID: ${revenue.id}`,
        error.message,
      );
      throw error;
    }
  });

  // Adjust account balance when revenue amount or account changes
  Revenue.addHook("afterUpdate", async (revenue, options) => {
    try {
      const previous = revenue._previousDataValues || {};
      const oldAccountId = previous.accountId;
      const newAccountId = revenue.accountId;
      const oldAmount = Number(previous.amount) || 0;
      const newAmount = Number(revenue.amount) || 0;

      if (!newAccountId) {
        throw new Error(`accountId is required for revenue ID: ${revenue.id}`);
      }

      const AccountModel = sequelize.models.Account;
      if (!AccountModel) {
        throw new Error("Account model not found");
      }

      // Account changed: reverse old account credit, apply new account credit
      if (oldAccountId && oldAccountId !== newAccountId) {
        const oldAccount = await AccountModel.findByPk(oldAccountId, {
          transaction: options.transaction,
        });
        if (oldAccount) {
          await oldAccount.update(
            {
              currentBalance:
                Number(oldAccount.currentBalance) - oldAmount,
            },
            { transaction: options.transaction },
          );
        }

        const newAccount = await AccountModel.findByPk(newAccountId, {
          transaction: options.transaction,
        });
        if (!newAccount) {
          throw new Error(
            `Associated account not found for accountId: ${newAccountId}`,
          );
        }
        await newAccount.update(
          {
            currentBalance: Number(newAccount.currentBalance) + newAmount,
          },
          { transaction: options.transaction },
        );
        return;
      }

      const amountDifference = newAmount - oldAmount;
      if (amountDifference === 0) return;

      const account = await AccountModel.findByPk(newAccountId, {
        transaction: options.transaction,
      });
      if (!account) {
        throw new Error(
          `Associated account not found for accountId: ${newAccountId}`,
        );
      }

      await account.update(
        {
          currentBalance: Number(account.currentBalance) + amountDifference,
        },
        { transaction: options.transaction },
      );
    } catch (error) {
      console.error(
        `[Revenue Hook] Error in afterUpdate for revenue ID: ${revenue.id}`,
        error.message,
      );
      throw error;
    }
  });

  // Deduct revenue amount from account when revenue is deleted
  Revenue.addHook("afterDestroy", async (revenue, options) => {
    try {
      if (!revenue.accountId) {
        throw new Error(`accountId is required for revenue ID: ${revenue.id}`);
      }

      const AccountModel = sequelize.models.Account;
      if (!AccountModel) {
        throw new Error("Account model not found");
      }

      const account = await AccountModel.findByPk(revenue.accountId, {
        transaction: options.transaction,
      });

      if (!account) {
        console.warn(
          `Account not found for accountId: ${revenue.accountId} during revenue deletion`,
        );
        return;
      }

      const newBalance =
        Number(account.currentBalance) - Number(revenue.amount);

      await account.update(
        { currentBalance: newBalance },
        { transaction: options.transaction },
      );
    } catch (error) {
      console.error(
        `[Revenue Hook] Error in afterDestroy for revenue ID: ${revenue.id}`,
        error.message,
      );
      throw error;
    }
  });

  return Revenue;
};
