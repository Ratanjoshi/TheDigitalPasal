const { Op } = require("sequelize");
const {
  trashItemModel,
  productModel,
  productCategoryModel,
  customerModel,
  supplierModel,
  addonModel,
  openItemModel,
  departmentModel,
  floorModel,
  tableModel,
  expenseCategoryModel,
  purchaseCategoryModel,
  emailTemplateModel,
  userModel,
  roleModel,
  revenueModel,
  expenseModel,
  purchaseModel,
  purchaseItemModel,
  mediaCategoryModel,
  sequelize,
} = require("../models");

const RETENTION_DAYS = 30;

/** Soft-deleted resources stay in DB; trash restore flips isDeleted. */
const SOFT_DELETE_TYPES = new Set(["user", "role"]);

const getResourceModels = () => ({
  product: productModel,
  product_category: productCategoryModel,
  customer: customerModel,
  supplier: supplierModel,
  addon: addonModel,
  open_item: openItemModel,
  department: departmentModel,
  floor: floorModel,
  table: tableModel,
  expense_category: expenseCategoryModel,
  purchase_category: purchaseCategoryModel,
  email_template: emailTemplateModel,
  revenue: revenueModel,
  expense: expenseModel,
  purchase: purchaseModel,
  user: userModel,
  role: roleModel,
  media_category: mediaCategoryModel,
});

const RESOURCE_LABELS = {
  product: "Product",
  product_category: "Categories",
  customer: "Customer",
  supplier: "Supplier",
  addon: "Accessories",
  open_item: "Open Item",
  department: "Department",
  floor: "Floor",
  table: "Table",
  expense_category: "Expense Category",
  purchase_category: "Purchase Category",
  email_template: "Email Template",
  revenue: "Revenue",
  expense: "Expense",
  purchase: "Purchase",
  user: "User",
  role: "Role",
  media_category: "Media Folder",
};

const displayNameFromRecord = (resourceType, record) => {
  const data = typeof record?.toJSON === "function" ? record.toJSON() : record;
  if (!data) return "#";

  if (resourceType === "revenue") {
    const amount = data.amount != null ? `Rs. ${data.amount}` : "";
    return (
      (data.remarks && String(data.remarks).trim()) ||
      [amount, data.id != null ? `#${data.id}` : ""].filter(Boolean).join(" ") ||
      `Revenue #${data.id || ""}`
    );
  }

  if (resourceType === "expense") {
    const amount = data.amount != null ? `Rs. ${data.amount}` : "";
    return (
      (data.remarks && String(data.remarks).trim()) ||
      [amount, data.id != null ? `#${data.id}` : ""].filter(Boolean).join(" ") ||
      `Expense #${data.id || ""}`
    );
  }

  if (resourceType === "purchase") {
    return (
      data.invoiceNumber ||
      (data.totalAmount != null
        ? `Purchase #${data.id} (Rs. ${data.totalAmount})`
        : `Purchase #${data.id || ""}`)
    );
  }

  if (resourceType === "role") {
    return data.title || `Role #${data.id || ""}`;
  }

  return (
    data?.name ||
    data?.title ||
    data?.tableNo ||
    data?.floorNo ||
    data?.username ||
    data?.email ||
    `#${data?.id || ""}`
  );
};

const expiresAtFromNow = () => {
  const d = new Date();
  d.setDate(d.getDate() + RETENTION_DAYS);
  return d;
};

/** Ensure trash JSON is a plain object (handles string / Buffer / dataValues). */
const normalizePayload = (raw) => {
  let data = raw;
  if (data == null) return null;

  if (Buffer.isBuffer(data)) {
    data = data.toString("utf8");
  }

  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }

  if (typeof data !== "object" || Array.isArray(data)) return null;

  // Unwrap accidental Sequelize shapes
  if (data.dataValues && typeof data.dataValues === "object") {
    data = data.dataValues;
  }

  return data;
};

/** Keep only real table columns so association keys cannot break create(). */
const pickModelAttributes = (Model, data, { includeId = true } = {}) => {
  const attrs = Model?.rawAttributes || {};
  const out = {};
  for (const key of Object.keys(attrs)) {
    if (key === "createdAt" || key === "updatedAt") continue;
    if (!includeId && key === "id") continue;
    if (!Object.prototype.hasOwnProperty.call(data, key)) continue;
    if (data[key] === undefined) continue;
    out[key] = data[key];
  }
  return out;
};

const snapshotRecord = (resourceType, record) => {
  const Model = getResourceModels()[resourceType];
  const plain =
    typeof record?.get === "function"
      ? record.get({ plain: true })
      : typeof record?.toJSON === "function"
        ? record.toJSON()
        : { ...record };

  if (Model?.rawAttributes) {
    return pickModelAttributes(Model, plain, { includeId: true });
  }

  // Fallback: strip common association bags
  const {
    mediaArr,
    addons,
    variants,
    product_category,
    department,
    ...rest
  } = plain || {};
  return rest;
};

/**
 * Resolve who performed the delete from the auth user (JWT + DB fallback).
 */
const resolveDeletedBy = async (req) => {
  const deletedBy = req?.user?.id || null;
  let deletedByName =
    req?.user?.username || req?.user?.email || req?.user?.name || null;

  if (deletedBy && !deletedByName) {
    try {
      const user = await userModel.findByPk(deletedBy, {
        attributes: ["username", "email"],
      });
      deletedByName = user?.username || user?.email || null;
    } catch (_) {
      // keep null if lookup fails
    }
  }

  return { deletedBy, deletedByName };
};

/**
 * Snapshot a record into trash before hard-delete (or soft-delete).
 * Call this right before Model.destroy() / soft-delete update.
 * Optional `related` is merged into payload (e.g. purchase line items).
 */
const archiveToTrash = async ({
  resourceType,
  record,
  req,
  transaction,
  related,
}) => {
  if (!record) return null;
  const payload = {
    ...snapshotRecord(resourceType, record),
    ...(related && typeof related === "object" ? related : {}),
  };
  const { deletedBy, deletedByName } = await resolveDeletedBy(req);

  // Avoid duplicate trash rows for the same soft-deleted resource
  if (SOFT_DELETE_TYPES.has(resourceType) && payload.id != null) {
    await trashItemModel.destroy({
      where: { resourceType, resourceId: payload.id },
      transaction,
    });
  }

  return trashItemModel.create(
    {
      resourceType,
      resourceId: payload.id,
      displayName: String(displayNameFromRecord(resourceType, payload)),
      payload,
      deletedBy,
      deletedByName,
      expiresAt: expiresAtFromNow(),
    },
    { transaction },
  );
};

const listTrash = async (req) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const resourceType = req.query.resourceType;

  const where = {
    [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }],
  };
  if (resourceType) where.resourceType = resourceType;

  const { count, rows } = await trashItemModel.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  const missingNameIds = [
    ...new Set(
      rows
        .filter((row) => row.deletedBy && !row.deletedByName)
        .map((row) => row.deletedBy),
    ),
  ];

  let userNameById = {};
  if (missingNameIds.length > 0) {
    const users = await userModel.findAll({
      where: { id: missingNameIds },
      attributes: ["id", "username", "email"],
    });
    userNameById = Object.fromEntries(
      users.map((user) => [user.id, user.username || user.email || null]),
    );
  }

  return {
    status: 200,
    success: true,
    message: "Recently deleted items retrieved",
    data: {
      data: rows.map((row) => {
        const plain = row.toJSON();
        return {
          ...plain,
          deletedByName:
            plain.deletedByName ||
            userNameById[plain.deletedBy] ||
            null,
          resourceLabel:
            RESOURCE_LABELS[plain.resourceType] || plain.resourceType,
        };
      }),
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit) || 1,
    },
  };
};

const restoreTrashItem = async (req) => {
  const id = +req.params.id;
  const item = await trashItemModel.findByPk(id);
  if (!item) {
    return {
      status: 404,
      success: false,
      message: "Deleted item not found",
      data: null,
    };
  }

  if (item.expiresAt && new Date(item.expiresAt) < new Date()) {
    await item.destroy();
    return {
      status: 410,
      success: false,
      message: "This item has expired and can no longer be restored",
      data: null,
    };
  }

  const Model = getResourceModels()[item.resourceType];
  if (!Model) {
    return {
      status: 400,
      success: false,
      message: `Restore is not supported for ${item.resourceType}`,
      data: null,
    };
  }

  const normalized = normalizePayload(item.payload);
  if (!normalized) {
    return {
      status: 422,
      success: false,
      message:
        "Archived data is missing or corrupted and cannot be restored. Permanently delete this entry and recreate the item.",
      data: null,
    };
  }

  const purchaseItems = Array.isArray(normalized._purchaseItems)
    ? normalized._purchaseItems
    : [];
  const { _purchaseItems, ...recordPayload } = normalized;

  const withId = pickModelAttributes(Model, recordPayload, { includeId: true });
  const withoutId = pickModelAttributes(Model, recordPayload, {
    includeId: false,
  });

  // Soft-deleted resources: flip flags instead of re-creating
  if (SOFT_DELETE_TYPES.has(item.resourceType)) {
    const transaction = await sequelize.transaction();
    try {
      const existing = await Model.findByPk(item.resourceId, { transaction });
      if (existing) {
        const restoreFields = { isDeleted: false };
        if (Object.prototype.hasOwnProperty.call(existing.toJSON(), "isActive")) {
          restoreFields.isActive = true;
        }
        await existing.update(restoreFields, { transaction });
        await item.destroy({ transaction });
        await transaction.commit();
        return {
          status: 200,
          success: true,
          message: `"${item.displayName}" restored successfully`,
          data: {
            resourceType: item.resourceType,
            resourceId: item.resourceId,
          },
        };
      }
      await transaction.rollback();
    } catch (error) {
      await transaction.rollback();
      return {
        status: 500,
        success: false,
        message: error?.message || "Failed to restore item",
        data: null,
      };
    }
  }

  // Guard against empty snapshots (would surface as notNull violations).
  const requiredAttrs = Object.entries(Model.rawAttributes || {})
    .filter(
      ([key, attr]) =>
        key !== "id" &&
        attr.allowNull === false &&
        attr.defaultValue === undefined &&
        !attr._autoGenerated,
    )
    .map(([key]) => key);

  const missingRequired = requiredAttrs.filter(
    (key) => withoutId[key] === null || withoutId[key] === undefined,
  );
  if (missingRequired.length > 0) {
    return {
      status: 422,
      success: false,
      message: `Cannot restore "${item.displayName}": archived data is incomplete (missing ${missingRequired.join(", ")}). Permanently delete this entry and recreate the item.`,
      data: { missing: missingRequired },
    };
  }

  const originalId = withId.id;
  const transaction = await sequelize.transaction();
  try {
    const existing = originalId
      ? await Model.findByPk(originalId, { transaction })
      : null;

    if (existing) {
      await transaction.rollback();
      return {
        status: 409,
        success: false,
        message:
          "A record with the same id already exists. Remove it first, or restore failed.",
        data: null,
      };
    }

    // Prefer restoring with the original id so historical links still work.
    const created = await Model.create({ ...withId }, { transaction });

    if (item.resourceType === "purchase" && purchaseItems.length > 0) {
      for (const line of purchaseItems) {
        const lineData = pickModelAttributes(purchaseItemModel, line, {
          includeId: true,
        });
        lineData.purchaseId = created.id;
        await purchaseItemModel.create(lineData, { transaction });
      }
    }

    await item.destroy({ transaction });
    await transaction.commit();

    return {
      status: 200,
      success: true,
      message: `"${item.displayName}" restored successfully`,
      data: { resourceType: item.resourceType, resourceId: originalId },
    };
  } catch (error) {
    await transaction.rollback();

    // Retry without forcing id (e.g. unique slug conflicts on id reuse edge cases)
    try {
      const created = await Model.create({ ...withoutId });
      if (item.resourceType === "purchase" && purchaseItems.length > 0) {
        for (const line of purchaseItems) {
          const lineData = pickModelAttributes(purchaseItemModel, line, {
            includeId: false,
          });
          lineData.purchaseId = created.id;
          await purchaseItemModel.create(lineData);
        }
      }
      await item.destroy();
      return {
        status: 200,
        success: true,
        message: `"${item.displayName}" restored successfully`,
        data: {
          resourceType: item.resourceType,
          resourceId: created.id,
        },
      };
    } catch (retryError) {
      const message =
        retryError?.original?.sqlMessage ||
        retryError?.message ||
        "Failed to restore item";
      return {
        status: 500,
        success: false,
        message,
        data: null,
      };
    }
  }
};

const permanentlyDeleteTrashItem = async (req) => {
  const item = await trashItemModel.findByPk(+req.params.id);
  if (!item) {
    return {
      status: 404,
      success: false,
      message: "Deleted item not found",
      data: null,
    };
  }

  // Soft-deleted entities still exist — hard-remove them on permanent delete
  if (SOFT_DELETE_TYPES.has(item.resourceType)) {
    const Model = getResourceModels()[item.resourceType];
    if (Model) {
      const existing = await Model.findByPk(item.resourceId);
      if (existing) {
        try {
          await existing.destroy();
        } catch (error) {
          return {
            status: 409,
            success: false,
            message:
              error?.original?.sqlMessage ||
              error?.message ||
              "Cannot permanently delete this record because it is still referenced.",
            data: null,
          };
        }
      }
    }
  }

  await item.destroy();
  return {
    status: 200,
    success: true,
    message: "Item permanently deleted",
    data: null,
  };
};

const purgeExpired = async () => {
  const deleted = await trashItemModel.destroy({
    where: {
      expiresAt: { [Op.lt]: new Date() },
    },
  });
  return deleted;
};

module.exports = {
  archiveToTrash,
  listTrash,
  restoreTrashItem,
  permanentlyDeleteTrashItem,
  purgeExpired,
  RESOURCE_LABELS,
  RETENTION_DAYS,
};
