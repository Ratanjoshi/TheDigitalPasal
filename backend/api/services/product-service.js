const { Op } = require("sequelize");
const generalConstant = require("../../constants/general-constant");
const { parseExcel } = require("../../utils/excelParser");
const {
  productModel,
  productMediaModel,
  productVariantModel,
  addonModel,
  sequelize,
} = require("../../models");
const paginate = require("../../utils/paginate");
const slugGenerator = require("../../utils/slugify");

const normalizeProductCode = (code) => String(code ?? "").trim().toUpperCase();
const normalizeBarcode = (code) => {
  const value = String(code ?? "")
    .trim()
    .toUpperCase();
  return value || null;
};

const normalizeSizeCode = (name) =>
  String(name || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9_-]/g, "");

const barcodeFromSku = (productCode, variantName = null) => {
  const sku = normalizeProductCode(productCode);
  if (!sku) return null;
  if (!variantName) return sku;
  const size = normalizeSizeCode(variantName);
  return size ? `${sku}-${size}` : sku;
};

const barcodeConflict = (barcode, label) => ({
  ok: false,
  response: {
    status: 409,
    success: false,
    message: `Barcode "${barcode}" is already used by ${label}`,
    errors: { barcode: "Barcode must be unique" },
    data: null,
  },
});

/** Reject duplicate barcodes inside the same create/update payload. */
const assertUniquePayloadBarcodes = (barcodes) => {
  const seen = new Set();
  for (const barcode of barcodes) {
    if (!barcode) continue;
    if (seen.has(barcode)) {
      return barcodeConflict(barcode, "another size in this product");
    }
    seen.add(barcode);
  }
  return { ok: true };
};

const ensureBarcodesAvailable = async (
  barcodes,
  { excludeProductId, excludeVariantIds = [], transaction } = {},
) => {
  const unique = [
    ...new Set(
      (Array.isArray(barcodes) ? barcodes : [barcodes])
        .map((code) => normalizeBarcode(code))
        .filter(Boolean),
    ),
  ];
  if (!unique.length) return { ok: true };

  const excludeVariantIdSet = new Set(
    (excludeVariantIds || []).filter(Boolean).map(Number),
  );

  const [productHits, variantHits] = await Promise.all([
    productModel.findAll({
      where: {
        barcode: { [Op.in]: unique },
        ...(excludeProductId ? { id: { [Op.ne]: excludeProductId } } : {}),
      },
      attributes: ["id", "name", "barcode"],
      transaction,
    }),
    productVariantModel.findAll({
      where: {
        barcode: { [Op.in]: unique },
        ...(excludeVariantIdSet.size
          ? { id: { [Op.notIn]: [...excludeVariantIdSet] } }
          : {}),
      },
      attributes: ["id", "name", "barcode", "productId"],
      include: [
        {
          model: productModel,
          as: "product",
          attributes: ["id", "name"],
        },
      ],
      transaction,
    }),
  ]);

  if (productHits.length) {
    const hit = productHits[0];
    return barcodeConflict(hit.barcode, `"${hit.name}"`);
  }
  if (variantHits.length) {
    const hit = variantHits[0];
    return barcodeConflict(
      hit.barcode,
      `a size of "${hit.product?.name || "a product"}"`,
    );
  }

  return { ok: true };
};

const ensureBarcodeAvailable = async (
  barcode,
  { excludeProductId, excludeVariantId, transaction } = {},
) =>
  ensureBarcodesAvailable([barcode], {
    excludeProductId,
    excludeVariantIds: excludeVariantId ? [excludeVariantId] : [],
    transaction,
  });

const findByBarcode = async (req) => {
  try {
    const raw = normalizeBarcode(req.params.code);
    if (!raw) {
      return {
        status: 400,
        success: false,
        message: "Barcode is required",
        data: null,
      };
    }

    const include = [
      { model: productMediaModel, as: "mediaArr" },
      { model: productVariantModel, as: "variants" },
      { model: addonModel, as: "addons" },
    ];

    const findSizeOnProduct = (prod, sizeCode) => {
      if (!prod || !sizeCode) return null;
      const variants = Array.isArray(prod.variants) ? prod.variants : [];
      return (
        variants.find(
          (v) =>
            normalizeBarcode(v.barcode) === raw ||
            normalizeSizeCode(v.name) === sizeCode ||
            barcodeFromSku(prod.productCode, v.name) ===
              normalizeProductCode(raw),
        ) || null
      );
    };

    // 1) Exact product barcode
    let product = await productModel.findOne({
      where: { barcode: raw },
      include,
    });
    let variant = null;

    // 2) Size / variant barcode
    if (!product) {
      variant = await productVariantModel.findOne({
        where: { barcode: raw },
        include: [
          {
            model: productModel,
            as: "product",
            include,
          },
        ],
      });
      product = variant?.product || null;
    }

    // 3) Fallback: SKU or SKU-SIZE (until printed labels catch up)
    if (!product) {
      const normalized = normalizeProductCode(raw);
      const dashAt = normalized.lastIndexOf("-");
      if (dashAt > 0) {
        const maybeSku = normalized.slice(0, dashAt);
        const maybeSize = normalized.slice(dashAt + 1);
        product = await productModel.findOne({
          where: { productCode: maybeSku },
          include,
        });
        if (product) {
          variant = findSizeOnProduct(product, maybeSize);
          if (!variant) {
            return {
              status: 404,
              success: false,
              message: `No size "${maybeSize}" for SKU "${maybeSku}"`,
              data: null,
            };
          }
        }
      }
      if (!product) {
        product = await productModel.findOne({
          where: { productCode: normalized },
          include,
        });
      }
    }

    if (!product) {
      return {
        status: 404,
        success: false,
        message: `No product found for barcode "${raw}"`,
        data: null,
      };
    }

    // Sized garments must resolve to a size — never sell the parent alone.
    if (product.hasVariant && !variant) {
      const variants = Array.isArray(product.variants) ? product.variants : [];
      if (variants.length > 0) {
        return {
          status: 400,
          success: false,
          message: `Scan a size barcode for "${product.name}" (e.g. ${barcodeFromSku(product.productCode, variants[0].name)})`,
          data: null,
        };
      }
    }

    const plain = product.toJSON ? product.toJSON() : product;
    return {
      status: 200,
      success: true,
      message: "Product found",
      data: {
        ...plain,
        matchedVariant: variant
          ? {
              id: variant.id,
              name: variant.name,
              price: variant.price,
              quantity: variant.quantity,
              barcode: variant.barcode,
            }
          : null,
        scannedCode: raw,
      },
    };
  } catch (error) {
    console.error("findByBarcode error:", error);
    throw error;
  }
};

/**
 * If a product row still exists but was already archived to trash, remove the
 * orphan so the product code can be reused.
 */
const removeOrphanTrashedProduct = async (product, transaction) => {
  if (!product) return false;
  const { trashItemModel } = require("../../models");
  const trashed = await trashItemModel.findOne({
    where: {
      resourceType: "product",
      resourceId: product.id,
    },
    transaction,
  });
  if (!trashed) return false;
  await product.destroy({ transaction });
  return true;
};

const ensureProductCodeAvailable = async (
  productCode,
  { excludeId, transaction } = {},
) => {
  const existing = await productModel.findOne({
    where: {
      productCode,
      ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}),
    },
    transaction,
  });
  if (!existing) return { ok: true };

  const removed = await removeOrphanTrashedProduct(existing, transaction);
  if (removed) return { ok: true };

  return {
    ok: false,
    existing,
    response: {
      status: 409,
      success: false,
      message: `Product code "${productCode}" is already used by "${existing.name}"`,
      errors: {
        productCode: "Product code must be unique",
      },
      data: null,
    },
  };
};

const create = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    req.body.slug = slugGenerator(req.body.name);
    if (req.body.productCode) {
      req.body.productCode = normalizeProductCode(req.body.productCode);
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "barcode")) {
      req.body.barcode = normalizeBarcode(req.body.barcode);
    }
    if (!req.body.departmentId) {
      delete req.body.departmentId;
    }
    req.body.hasVariant =
      req.body.hasVariant ||
      (req.body.variants && req.body.variants.length > 0);
    // Ensure product-level quantity is set even if not provided by client
    if (
      typeof req.body.quantity === "undefined" ||
      req.body.quantity === null
    ) {
      req.body.quantity = 0;
    }

    if (req.body.productCode) {
      const codeCheck = await ensureProductCodeAvailable(req.body.productCode, {
        transaction,
      });
      if (!codeCheck.ok) {
        await transaction.rollback();
        return codeCheck.response;
      }
    }

    // Default barcode = SKU when blank (simple products).
    if (!req.body.hasVariant && !req.body.barcode && req.body.productCode) {
      req.body.barcode = barcodeFromSku(req.body.productCode);
    }

    if (req.body.barcode) {
      const barcodeCheck = await ensureBarcodeAvailable(req.body.barcode, {
        transaction,
      });
      if (!barcodeCheck.ok) {
        await transaction.rollback();
        return barcodeCheck.response;
      }
    }

    if (Array.isArray(req.body.variants)) {
      req.body.variants = req.body.variants.map((variant) => ({
        ...variant,
        barcode:
          normalizeBarcode(variant.barcode) ||
          barcodeFromSku(req.body.productCode, variant.name),
      }));
      const payloadCheck = assertUniquePayloadBarcodes(
        req.body.variants.map((v) => v.barcode),
      );
      if (!payloadCheck.ok) {
        await transaction.rollback();
        return payloadCheck.response;
      }
      const barcodeCheck = await ensureBarcodesAvailable(
        req.body.variants.map((v) => v.barcode),
        { transaction },
      );
      if (!barcodeCheck.ok) {
        await transaction.rollback();
        return barcodeCheck.response;
      }
    }

    // Sized products keep barcodes on sizes, not the parent.
    if (req.body.hasVariant) {
      req.body.barcode = null;
    }

    const product = await productModel.create(req.body, { transaction });
    await product.update({ order: product?.id }, { transaction });

    // Handle media uploads
    const mediaArr = req.body.mediaArr;
    if (mediaArr?.length > 0) {
      const bulkMedia = mediaArr.map((each) => ({
        imageUrl: each,
        productId: product.id,
      }));
      await productMediaModel.bulkCreate(bulkMedia, { transaction });
    }

    // Handle variants if any
    const variants = req.body.variants;
    if (req.body.hasVariant && variants?.length > 0) {
      const bulkVariants = variants.map((variant) => ({
        ...variant,
        productId: product.id,
      }));
      await productVariantModel.bulkCreate(bulkVariants, { transaction });
    }

    // Handle addons if any
    if (Array.isArray(req.body.addons) && req.body.addons.length > 0) {
      const validAddons = await addonModel.findAll({
        where: { id: req.body.addons },
        transaction,
      });
      await product.addAddons(validAddons, { transaction });
    }

    if (!product) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT.CREATE_PRODUCT_FAILURE,
        data: null,
      };
    }

    // Fetch the created product with all associations
    const createdProduct = await productModel.findByPk(product.id, {
      include: [
        { model: productMediaModel, as: "mediaArr" },
        { model: productVariantModel, as: "variants" },
        { model: addonModel, as: "addons" },
      ],
      transaction,
    });

    await transaction.commit();
    return {
      ...generalConstant.EN.PRODUCT.CREATE_PRODUCT_SUCCESS,
      data: createdProduct,
    };
  } catch (error) {
    await transaction.rollback();
    if (
      error?.name === "SequelizeUniqueConstraintError" ||
      error?.name === "SequelizeValidationError"
    ) {
      const fieldError = error?.errors?.find((e) => e.path === "productCode");
      if (fieldError) {
        return {
          status: 409,
          success: false,
          message: `Product code must be unique`,
          errors: { productCode: "Product code must be unique" },
          data: null,
        };
      }
    }
    throw error;
  }
};

const list = async (req) => {
  try {
    let { limit, page, slug, category, name, search } = req.query;
    const filters = category ? { productCategoryId: category } : {};
    const include = [
      { model: productMediaModel, as: "mediaArr" },
      { model: addonModel, as: "addons" },
      {
        model: productVariantModel,
        as: "variants",
        attributes: ["id", "name", "barcode", "price", "quantity"],
        required: false,
      },
    ];

    if (slug) {
      filters.slug = {
        [Op.like]: `%${slug}%`,
      };
    }
    // `search` matches against either the product name or the product code.
    // Product codes are stored uppercased/trimmed on write, so search both the
    // raw and uppercased term to keep code matching case-insensitive.
    const searchTerm = (search || name || "").trim();
    if (searchTerm) {
      filters[Op.or] = [
        { name: { [Op.like]: `%${searchTerm}%` } },
        { productCode: { [Op.like]: `%${searchTerm.toUpperCase()}%` } },
        { barcode: { [Op.like]: `%${searchTerm}%` } },
      ];
    }
    const order = [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ];

    const result = await paginate(productModel, {
      limit,
      page,
      filters,
      include,
      order,
      distinct: true, // Important for correct count when using includes with many-to-many
    });

    if (!result) {
      return {
        ...generalConstant.EN.PRODUCT.PRODUCT_LIST_FAILURE,
        data: null,
      };
    }

    return {
      ...generalConstant.EN.PRODUCT.PRODUCT_LIST_SUCCESS,
      data: result,
    };
  } catch (error) {
    throw error;
  }
};

const getById = async (req) => {
  try {
    const product = await productModel.findByPk(+req.params.id, {
      include: [
        { model: productMediaModel, as: "mediaArr" },
        { model: productVariantModel, as: "variants" },
        {
          model: addonModel,
          as: "addons",
          through: { attributes: [] }, // Exclude the join table attributes
        },
      ],
    });

    if (!product) {
      return {
        ...generalConstant.EN.PRODUCT.PRODUCT_NOT_FOUND,
        data: null,
      };
    }

    // Transform the response to include addons at the same level as variants
    const responseData = {
      ...product.get({ plain: true }),
      addons: product.addons || [],
    };

    return {
      ...generalConstant.EN.PRODUCT.PRODUCT_GET_SUCCESS,
      data: responseData,
    };
  } catch (error) {
    console.error("Error in getById:", error);
    throw error;
  }
};

const updateById = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    const product = await productModel.findByPk(+req.params.id, {
      include: [
        { model: addonModel, as: "addons" },
        { model: productMediaModel, as: "mediaArr" },
        { model: productVariantModel, as: "variants" },
      ],
      transaction,
    });
    if (!product) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT.PRODUCT_NOT_FOUND,
        data: null,
      };
    }

    const { mediaArr, variants, addons, ...productData } = req.body;

    if (productData.productCode) {
      productData.productCode = normalizeProductCode(productData.productCode);
      const codeCheck = await ensureProductCodeAvailable(
        productData.productCode,
        { excludeId: product.id, transaction },
      );
      if (!codeCheck.ok) {
        await transaction.rollback();
        return codeCheck.response;
      }
    }
    const effectiveCode =
      productData.productCode || product.productCode || null;
    const willHaveVariants =
      productData.hasVariant === true ||
      (Array.isArray(variants) && variants.length > 0
        ? true
        : productData.hasVariant === false
          ? false
          : !!product.hasVariant);

    if (willHaveVariants) {
      productData.barcode = null;
    } else {
      const incoming = Object.prototype.hasOwnProperty.call(
        productData,
        "barcode",
      )
        ? normalizeBarcode(productData.barcode)
        : normalizeBarcode(product.barcode);
      productData.barcode = incoming || barcodeFromSku(effectiveCode);
      if (productData.barcode) {
        const barcodeCheck = await ensureBarcodeAvailable(productData.barcode, {
          excludeProductId: product.id,
          transaction,
        });
        if (!barcodeCheck.ok) {
          await transaction.rollback();
          return barcodeCheck.response;
        }
      }
    }
    if (!productData.departmentId) {
      productData.departmentId = null;
    }

    // Update product data
    const updated = await product.update(productData, { transaction });
    if (!updated) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT.UPDATE_PRODUCT_FAILURE,
        data: null,
      };
    }

    // Handle media updates
    if (Array.isArray(mediaArr)) {
      await productMediaModel.destroy({
        where: { productId: product.id },
        transaction,
      });

      const bulkMedia = mediaArr.map((imageUrl) => ({
        imageUrl,
        productId: product.id,
      }));

      await productMediaModel.bulkCreate(bulkMedia, { transaction });
    }

    // Upsert sizes so order_items.productVariantId stays valid across edits.
    if (
      productData.hasVariant &&
      Array.isArray(variants) &&
      variants.length > 0
    ) {
      const normalizedVariants = variants.map((variant) => ({
        ...variant,
        name: String(variant.name || "").trim(),
        barcode:
          normalizeBarcode(variant.barcode) ||
          barcodeFromSku(effectiveCode, variant.name),
      }));

      const payloadCheck = assertUniquePayloadBarcodes(
        normalizedVariants.map((v) => v.barcode),
      );
      if (!payloadCheck.ok) {
        await transaction.rollback();
        return payloadCheck.response;
      }

      const existingVariants = await productVariantModel.findAll({
        where: { productId: product.id },
        transaction,
      });
      const claimedIds = new Set();
      const planned = [];

      for (const incoming of normalizedVariants) {
        if (!incoming.name) continue;
        const match =
          (incoming.id &&
            existingVariants.find(
              (v) => v.id === Number(incoming.id) && !claimedIds.has(v.id),
            )) ||
          existingVariants.find(
            (v) =>
              !claimedIds.has(v.id) &&
              normalizeSizeCode(v.name) === normalizeSizeCode(incoming.name),
          ) ||
          null;
        if (match) claimedIds.add(match.id);
        planned.push({ incoming, match });
      }

      const barcodeCheck = await ensureBarcodesAvailable(
        planned.map(({ incoming }) => incoming.barcode),
        {
          excludeVariantIds: planned
            .map(({ match }) => match?.id)
            .filter(Boolean),
          transaction,
        },
      );
      if (!barcodeCheck.ok) {
        await transaction.rollback();
        return barcodeCheck.response;
      }

      for (const { incoming, match } of planned) {
        const payload = {
          name: incoming.name,
          barcode: incoming.barcode,
          price: incoming.price,
          quantity: incoming.quantity ?? 0,
          description: incoming.description ?? null,
          productId: product.id,
        };

        if (match) {
          await match.update(payload, { transaction });
        } else {
          const created = await productVariantModel.create(payload, {
            transaction,
          });
          claimedIds.add(created.id);
        }
      }

      const removeIds = existingVariants
        .filter((v) => !claimedIds.has(v.id))
        .map((v) => v.id);
      if (removeIds.length) {
        await productVariantModel.destroy({
          where: { id: { [Op.in]: removeIds } },
          transaction,
        });
      }
    } else if (productData.hasVariant === false || !productData.hasVariant) {
      await productVariantModel.destroy({
        where: { productId: product.id },
        transaction,
      });
    }

    // Handle addons association
    if (Array.isArray(addons)) {
      // First, remove all existing addon associations
      await product.removeAddons(await product.getAddons({ transaction }), {
        transaction,
      });

      // Then add the new addons
      if (addons.length > 0) {
        const validAddons = await addonModel.findAll({
          where: { id: addons },
          transaction,
        });
        await product.addAddons(validAddons, { transaction });
      }
    }

    // Fetch updated product with all associations
    const updatedProduct = await productModel.findByPk(+req.params.id, {
      include: [
        { model: productMediaModel, as: "mediaArr" },
        { model: productVariantModel, as: "variants" },
        { model: addonModel, as: "addons" },
      ],
      transaction,
    });

    if (!updatedProduct) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT.PRODUCT_NOT_FOUND,
        data: null,
      };
    }

    await transaction.commit();

    return {
      ...generalConstant.EN.PRODUCT.UPDATE_PRODUCT_SUCCESS,
      data: updatedProduct,
    };
  } catch (error) {
    console.error("UpdateById error:", error);
    await transaction.rollback().catch((rollbackError) => {
      console.error("Rollback error:", rollbackError);
    });
    throw error;
  }
};

const deleteById = async (req) => {
  try {
    const product = await productModel.findByPk(+req.params.id);
    if (!product) {
      return {
        ...generalConstant.EN.PRODUCT.PRODUCT_NOT_FOUND,
        data: null,
      };
    }

    // Archive first (best-effort). Never block hard-delete on trash failures —
    // otherwise productCode stays reserved and cannot be reused.
    try {
      const { archiveToTrash } = require("../../helpers/trash-helper");
      await archiveToTrash({
        resourceType: "product",
        record: product,
        req,
      });
    } catch (archiveError) {
      console.error(
        `[product delete] Failed to archive product ${product.id} to trash:`,
        archiveError.message,
      );
    }

    await product.destroy();
    return {
      ...generalConstant.EN.PRODUCT.PRODUCT_DELETE_SUCCESS,
      data: null,
    };
  } catch (error) {
    throw error;
  }
};

const bulkDeleteById = async (req) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
    if (ids.length === 0) {
      return {
        status: 400,
        success: false,
        message: "No product ids provided",
        data: null,
      };
    }

    const products = await productModel.findAll({
      where: { id: ids },
    });

    const { archiveToTrash } = require("../../helpers/trash-helper");
    let archived = 0;
    for (const product of products) {
      try {
        await archiveToTrash({
          resourceType: "product",
          record: product,
          req,
        });
        archived += 1;
      } catch (archiveError) {
        console.error(
          `[product bulk delete] Failed to archive product ${product.id}:`,
          archiveError.message,
        );
      }
      await product.destroy();
    }

    return {
      ...generalConstant.EN.PRODUCT.PRODUCT_DELETE_SUCCESS,
      message: `${products.length} product(s) deleted successfully${
        archived < products.length
          ? ` (${products.length - archived} not added to Recently Deleted)`
          : ""
      }`,
      data: null,
    };
  } catch (error) {
    throw error;
  }
};

const updateByOrder = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    const { orders } = req.body;

    await Promise.all(
      orders.map(({ id, order }) =>
        productModel.update({ order }, { where: { id }, transaction }),
      ),
    );

    await transaction.commit();
    return {
      status: 200,
      message: "Product Order update successfully",
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const importFromExcel = async (file) => {
  const transaction = await sequelize.transaction();
  try {
    const products = parseExcel(file.path);

    // Create products in database
    const createdProducts = await productModel.bulkCreate(products, {
      transaction,
      returning: true,
      validate: true,
    });

    await transaction.commit();
    return {
      status: 201,
      success: true,
      data: { count: createdProducts.length },
      message: "Products imported successfully",
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  create,
  list,
  getById,
  findByBarcode,
  updateById,
  deleteById,
  bulkDeleteById,
  updateByOrder,
  importFromExcel,
};
