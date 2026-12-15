const { Op } = require("sequelize");
const httpStatus = require("http-status");

const LOW_STOCK_AT = 5;

const resolveStockStatus = (quantity) => {
  const qty = Number(quantity) || 0;
  if (qty <= 0) return "out_of_stock";
  if (qty <= LOW_STOCK_AT) return "low_stock";
  return "in_stock";
};

/**
 * Apply a stock change and write a movement row.
 * Lazy-loads models to avoid circular requires with hooks.
 */
const applyStockChange = async ({
  productId,
  productVariantId = null,
  type,
  quantityChange,
  absoluteQuantity = null,
  note = null,
  orderId = null,
  userId = null,
  transaction,
}) => {
  const {
    productModel,
    productVariantModel,
    stockMovementModel,
  } = require("../models");

  const product = await productModel.findByPk(productId, {
    transaction,
    lock: transaction?.LOCK?.UPDATE,
  });
  if (!product) {
    return {
      status: httpStatus.NOT_FOUND,
      success: false,
      message: "Product not found",
      data: null,
    };
  }

  let variant = null;
  if (productVariantId) {
    variant = await productVariantModel.findOne({
      where: { id: productVariantId, productId },
      transaction,
      lock: transaction?.LOCK?.UPDATE,
    });
    if (!variant) {
      return {
        status: httpStatus.NOT_FOUND,
        success: false,
        message: "Size / variant not found for this product",
        data: null,
      };
    }
  } else if (product.hasVariant) {
    const variantCount = await productVariantModel.count({
      where: { productId },
      transaction,
    });
    if (variantCount > 0) {
      return {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message:
          "This item is tracked by size. Choose a size (e.g. XL) before adjusting stock.",
        data: null,
      };
    }
  }

  const before = variant
    ? Number(variant.quantity) || 0
    : Number(product.quantity) || 0;

  let change = Number(quantityChange);
  let after;

  if (type === "recount") {
    if (absoluteQuantity == null || Number.isNaN(Number(absoluteQuantity))) {
      return {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "Recount requires the counted quantity on hand",
        data: null,
      };
    }
    after = Math.max(0, Number(absoluteQuantity));
    change = after - before;
  } else {
    if (!Number.isFinite(change) || change === 0) {
      return {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "Quantity change must be a non-zero number",
        data: null,
      };
    }
    if (["received", "returned"].includes(type) && change < 0) {
      change = Math.abs(change);
    }
    if (["damaged", "shrinkage", "sold"].includes(type) && change > 0) {
      change = -Math.abs(change);
    }
    after = before + change;
    if (after < 0) {
      return {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: `Not enough stock. On hand: ${before}`,
        data: null,
      };
    }
  }

  const stockStatus = resolveStockStatus(after);

  if (variant) {
    await variant.update({ quantity: after }, { transaction });
    const siblingQty =
      Number(
        await productVariantModel.sum("quantity", {
          where: { productId, id: { [Op.ne]: variant.id } },
          transaction,
        }),
      ) || 0;
    const parentQty = siblingQty + after;
    await product.update(
      {
        quantity: parentQty,
        stockStatus: resolveStockStatus(parentQty),
      },
      { transaction },
    );
  } else {
    await product.update({ quantity: after, stockStatus }, { transaction });
  }

  const movement = await stockMovementModel.create(
    {
      productId,
      productVariantId: variant?.id ?? null,
      type,
      quantityBefore: before,
      quantityChange: change,
      quantityAfter: after,
      note: note || null,
      orderId: orderId || null,
      userId: userId || null,
    },
    { transaction },
  );

  return {
    status: httpStatus.OK,
    success: true,
    message: "Stock updated",
    data: {
      movement,
      stockStatus,
      quantity: after,
      productId,
      productVariantId: variant?.id ?? null,
    },
  };
};

module.exports = {
  LOW_STOCK_AT,
  resolveStockStatus,
  applyStockChange,
};
