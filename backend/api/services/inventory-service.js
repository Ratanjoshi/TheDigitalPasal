const httpStatus = require("http-status");
const {
  productModel,
  productVariantModel,
  productCategoryModel,
  productMediaModel,
  stockMovementModel,
  userModel,
  sequelize,
} = require("../../models");
const {
  LOW_STOCK_AT,
  resolveStockStatus,
  applyStockChange,
} = require("../../helpers/stock-helper");

const buildStockRow = ({
  product,
  variant = null,
  categoryName = null,
  imageUrl = null,
}) => {
  const quantity = variant
    ? Number(variant.quantity) || 0
    : Number(product.quantity) || 0;
  const stockStatus = resolveStockStatus(quantity);

  return {
    key: variant ? `v-${variant.id}` : `p-${product.id}`,
    productId: product.id,
    productVariantId: variant?.id ?? null,
    productName: product.name,
    variantName: variant?.name ?? null,
    categoryId: product.productCategoryId ?? null,
    categoryName: categoryName || product.product_category?.name || null,
    productCode: product.productCode || null,
    quantity,
    stockStatus,
    price: Number(variant?.price ?? product.price ?? 0),
    imageUrl,
    hasVariant: Boolean(product.hasVariant),
    trackLevel: variant ? "variant" : "product",
  };
};

const getProductImage = (product) =>
  product?.mediaArr?.[0]?.imageUrl || null;

const listStock = async (req) => {
  try {
    const {
      page = 1,
      limit = 20,
      q,
      categoryId,
      stockStatus,
      trackLevel,
    } = req.query;

    const products = await productModel.findAll({
      attributes: [
        "id",
        "name",
        "productCode",
        "productCategoryId",
        "hasVariant",
        "quantity",
        "price",
      ],
      where: categoryId
        ? { productCategoryId: Number(categoryId) }
        : undefined,
      include: [
        {
          model: productCategoryModel,
          as: "product_category",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: productMediaModel,
          as: "mediaArr",
          attributes: ["imageUrl"],
          required: false,
          separate: true,
          limit: 1,
        },
        {
          model: productVariantModel,
          as: "variants",
          attributes: ["id", "name", "quantity", "price"],
          required: false,
        },
      ],
      order: [
        ["name", "ASC"],
        [{ model: productVariantModel, as: "variants" }, "name", "ASC"],
      ],
    });

    const search = typeof q === "string" ? q.trim().toLowerCase() : "";
    let rows = [];

    for (const product of products) {
      const imageUrl = getProductImage(product);
      const categoryName = product.product_category?.name || null;
      const variants = Array.isArray(product.variants) ? product.variants : [];

      if (product.hasVariant && variants.length > 0) {
        if (trackLevel === "product") continue;
        for (const variant of variants) {
          rows.push(
            buildStockRow({ product, variant, categoryName, imageUrl }),
          );
        }
      } else {
        if (trackLevel === "variant") continue;
        rows.push(buildStockRow({ product, categoryName, imageUrl }));
      }
    }

    if (search) {
      rows = rows.filter((row) => {
        const haystack = [
          row.productName,
          row.variantName,
          row.categoryName,
          row.productCode,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(search);
      });
    }

    if (stockStatus && stockStatus !== "all") {
      rows = rows.filter((row) => row.stockStatus === stockStatus);
    }

    const total = rows.length;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(5000, Number(limit) || 20));
    const totalPages = Math.max(1, Math.ceil(total / limitNum) || 1);
    const start = (pageNum - 1) * limitNum;
    const data = rows.slice(start, start + limitNum);

    return {
      status: httpStatus.OK,
      success: true,
      message: "Inventory retrieved successfully",
      data: {
        data,
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        lowStockAt: LOW_STOCK_AT,
      },
    };
  } catch (error) {
    console.error("listStock error:", error);
    throw error;
  }
};

const summary = async () => {
  try {
    const products = await productModel.findAll({
      attributes: ["id", "hasVariant", "quantity"],
      include: [
        {
          model: productVariantModel,
          as: "variants",
          attributes: ["id", "quantity"],
          required: false,
        },
      ],
    });

    let totalSkus = 0;
    let totalUnits = 0;
    let lowStock = 0;
    let outOfStock = 0;

    for (const product of products) {
      const variants = Array.isArray(product.variants) ? product.variants : [];

      if (product.hasVariant && variants.length > 0) {
        for (const variant of variants) {
          const qty = Number(variant.quantity) || 0;
          const status = resolveStockStatus(qty);
          totalSkus += 1;
          totalUnits += Math.max(0, qty);
          if (status === "low_stock") lowStock += 1;
          else if (status === "out_of_stock") outOfStock += 1;
        }
      } else {
        const qty = Number(product.quantity) || 0;
        const status = resolveStockStatus(qty);
        totalSkus += 1;
        totalUnits += Math.max(0, qty);
        if (status === "low_stock") lowStock += 1;
        else if (status === "out_of_stock") outOfStock += 1;
      }
    }

    return {
      status: httpStatus.OK,
      success: true,
      message: "Inventory summary retrieved successfully",
      data: {
        totalSkus,
        totalUnits,
        lowStock,
        outOfStock,
        lowStockAt: LOW_STOCK_AT,
      },
    };
  } catch (error) {
    console.error("inventory summary error:", error);
    throw error;
  }
};

const listMovements = async (req) => {
  try {
    const {
      page = 1,
      limit = 20,
      productId,
      productVariantId,
      type,
      q,
    } = req.query;

    const { Op } = sequelize.Sequelize;
    const filters = {};
    if (productId) filters.productId = Number(productId);
    if (productVariantId) filters.productVariantId = Number(productVariantId);
    if (type) filters.type = type;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
    const offset = (pageNum - 1) * limitNum;
    const search = typeof q === "string" ? q.trim() : "";

    if (search) {
      filters[Op.or] = [
        { note: { [Op.like]: `%${search}%` } },
        { "$product.name$": { [Op.like]: `%${search}%` } },
        { "$product.productCode$": { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows, count } = await stockMovementModel.findAndCountAll({
      where: filters,
      include: [
        {
          model: productModel,
          as: "product",
          attributes: ["id", "name", "productCode"],
          required: !!search,
        },
        {
          model: productVariantModel,
          as: "variant",
          attributes: ["id", "name"],
          required: false,
        },
        {
          model: userModel,
          as: "user",
          attributes: ["id", "username", "firstName", "lastName"],
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: limitNum,
      offset,
      distinct: true,
      subQuery: false,
    });

    return {
      status: httpStatus.OK,
      success: true,
      message: "Stock movements retrieved successfully",
      data: {
        data: rows,
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limitNum) || 1),
      },
    };
  } catch (error) {
    console.error("listMovements error:", error);
    throw error;
  }
};

const adjustStock = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      productId,
      productVariantId = null,
      type,
      quantity,
      note,
    } = req.body;

    const result = await applyStockChange({
      productId: Number(productId),
      productVariantId: productVariantId ? Number(productVariantId) : null,
      type,
      quantityChange: ["recount"].includes(type) ? 0 : Number(quantity),
      absoluteQuantity: type === "recount" ? Number(quantity) : null,
      note,
      userId: req.user?.id || null,
      transaction,
    });

    if (!result.success) {
      await transaction.rollback();
      return result;
    }

    await transaction.commit();
    return {
      ...result,
      message: "Stock adjusted successfully",
    };
  } catch (error) {
    await transaction.rollback().catch(() => {});
    console.error("adjustStock error:", error);
    throw error;
  }
};

const normalizeHeader = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const pickCell = (row, aliases) => {
  const entries = Object.entries(row || {});
  for (const alias of aliases) {
    const want = normalizeHeader(alias);
    const match = entries.find(([key]) => normalizeHeader(key) === want);
    if (match && match[1] != null && String(match[1]).trim() !== "") {
      return String(match[1]).trim();
    }
  }
  return "";
};

const resolveBulkMode = (raw) => {
  const value = String(raw || "recount")
    .trim()
    .toLowerCase();
  if (["received", "receive", "add", "in", "stockin", "stock in"].includes(value)) {
    return "received";
  }
  return "recount";
};

/**
 * Bulk set/add stock from spreadsheet rows.
 * Columns (flexible headers): SKU, Size, Quantity, Mode, Note
 */
const bulkUpload = async (req) => {
  const fs = require("fs");
  const { parseInventoryExcel } = require("../../utils/inventoryExcelParser");
  const filePath = req.file?.path;

  if (!filePath) {
    return {
      status: httpStatus.BAD_REQUEST,
      success: false,
      message: "Please upload an Excel or CSV file",
      data: null,
    };
  }

  try {
    const rawRows = parseInventoryExcel(filePath);
    if (!rawRows.length) {
      return {
        status: httpStatus.BAD_REQUEST,
        success: false,
        message: "File has no data rows",
        data: { updated: 0, failed: 0, errors: [] },
      };
    }

    // One product query for the whole file — avoid N+1 lookups per row.
    const products = await productModel.findAll({
      attributes: [
        "id",
        "name",
        "productCode",
        "hasVariant",
        "quantity",
      ],
      include: [
        {
          model: productVariantModel,
          as: "variants",
          attributes: ["id", "name", "quantity"],
          required: false,
        },
      ],
    });
    const productBySku = new Map();
    for (const product of products) {
      const code = String(product.productCode || "")
        .trim()
        .toUpperCase();
      if (code) productBySku.set(code, product);
    }

    const results = {
      updated: 0,
      failed: 0,
      skipped: 0,
      errors: [],
    };

    for (let i = 0; i < rawRows.length; i += 1) {
      const excelRow = i + 2; // header is row 1
      const row = rawRows[i];
        const sku = pickCell(row, [
          "SKU",
          "Product Code",
          "ProductCode",
          "Code",
        ]);
      const size = pickCell(row, [
        "Size",
        "Variant",
        "Size Name",
        "Variant Name",
      ]);
      const qtyRaw = pickCell(row, [
        "Quantity",
        "Qty",
        "On Hand",
        "OnHand",
        "Stock",
        "Count",
      ]);
      const modeRaw = pickCell(row, ["Mode", "Type", "Action", "Method"]);
      const note =
        pickCell(row, ["Note", "Notes", "Remark", "Remarks"]) || "Bulk upload";

      if (!sku && !qtyRaw) {
        results.skipped += 1;
        continue;
      }

      if (!sku) {
        results.failed += 1;
        results.errors.push({
          row: excelRow,
          message: "Missing SKU / Product Code",
        });
        continue;
      }

      const quantity = Number(qtyRaw);
      if (
        !Number.isFinite(quantity) ||
        quantity < 0 ||
        !Number.isInteger(quantity)
      ) {
        results.failed += 1;
        results.errors.push({
          row: excelRow,
          sku,
          message: "Quantity must be a whole number ≥ 0",
        });
        continue;
      }

      const type = resolveBulkMode(modeRaw);
      if (type !== "recount" && quantity <= 0) {
        results.failed += 1;
        results.errors.push({
          row: excelRow,
          sku,
          message: "Received mode needs quantity > 0",
        });
        continue;
      }

      const product = productBySku.get(sku.trim().toUpperCase());
      if (!product) {
        results.failed += 1;
        results.errors.push({
          row: excelRow,
          sku,
          message: `No product found for SKU "${sku}"`,
        });
        continue;
      }

      const variants = Array.isArray(product.variants) ? product.variants : [];
      let productVariantId = null;

      if (product.hasVariant && variants.length > 0) {
        if (!size) {
          results.failed += 1;
          results.errors.push({
            row: excelRow,
            sku,
            message: "Size is required for this SKU (tracked by size)",
          });
          continue;
        }
        const want = size.toLowerCase();
        const variant = variants.find(
          (v) => String(v.name || "").trim().toLowerCase() === want,
        );
        if (!variant) {
          results.failed += 1;
          results.errors.push({
            row: excelRow,
            sku,
            message: `Size "${size}" not found for this SKU`,
          });
          continue;
        }
        productVariantId = variant.id;
      }

      const transaction = await sequelize.transaction();
      try {
        const result = await applyStockChange({
          productId: product.id,
          productVariantId,
          type,
          quantityChange: type === "recount" ? 0 : quantity,
          absoluteQuantity: type === "recount" ? quantity : null,
          note: `${note} (bulk row ${excelRow})`,
          userId: req.user?.id || null,
          transaction,
        });

        if (!result.success) {
          await transaction.rollback();
          results.failed += 1;
          results.errors.push({
            row: excelRow,
            sku,
            message: result.message || "Failed to update stock",
          });
          continue;
        }

        await transaction.commit();
        results.updated += 1;
      } catch (rowError) {
        await transaction.rollback().catch(() => {});
        results.failed += 1;
        results.errors.push({
          row: excelRow,
          sku,
          message: rowError.message || "Unexpected error",
        });
      }
    }

    return {
      status: httpStatus.OK,
      success: results.failed === 0,
      message:
        results.failed === 0
          ? `Updated ${results.updated} stock row(s)`
          : `Updated ${results.updated}, failed ${results.failed}`,
      data: results,
    };
  } finally {
    if (filePath) {
      try {
        fs.unlinkSync(filePath);
      } catch (_) {
        // ignore cleanup errors
      }
    }
  }
};

module.exports = {
  listStock,
  summary,
  listMovements,
  adjustStock,
  bulkUpload,
};
