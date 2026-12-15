const { Op } = require("sequelize");
const generalConstant = require("../../constants/general-constant");
const {
  productCategoryModel,
  productModel,
  sequelize,
} = require("../../models");
const paginate = require("../../utils/paginate");
const slugGenerator = require("../../utils/slugify");

const create = async (req) => {
  try {
    req.body.slug = slugGenerator(req.body.name);
    const productCategory = await productCategoryModel.create(req.body);
    await productCategory.update({
      order: productCategory?.id,
    });

    if (!productCategory) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.CREATE_PRODUCT_CATEGORY_FAILURE,
        data: null,
      };
    }

    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.CREATE_PRODUCT_CATEGORY_SUCCESS,
      data: productCategory,
    };
  } catch (error) {
    throw error;
  }
};

const list = async (req) => {
  try {
    let { limit, page, name } = req.query;
    const filters = {};
    const include = [];
    const order = [["order", "ASC"]];

    if (name && String(name).trim()) {
      filters.name = { [Op.like]: `%${String(name).trim()}%` };
    }

    const result = await paginate(productCategoryModel, {
      limit,
      page,
      filters,
      include,
      order,
    });

    if (!result) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_LIST_FAILURE,
        data: null,
      };
    }

    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_LIST_SUCCESS,
      data: result,
    };
  } catch (error) {
    throw error;
  }
};

const getById = async (req) => {
  try {
    const productCategory = await productCategoryModel.findByPk(+req.params.id);
    if (!productCategory) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_NOT_FOUND,
        data: null,
      };
    }
    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_GET_SUCCESS,
      data: productCategory,
    };
  } catch (error) {
    throw error;
  }
};

const updateById = async (req) => {
  try {
    const productCategory = await productCategoryModel.findByPk(+req.params.id);
    if (!productCategory) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_NOT_FOUND,
        data: null,
      };
    }
    req.body.slug = slugGenerator(req.body.name);

    const updated = await productCategory.update(req.body);
    if (!updated) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.UPDATE_PRODUCT_CATEGORY_FAILURE,
        data: null,
      };
    }
    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.UPDATE_PRODUCT_CATEGORY_SUCCESS,
      data: updated,
    };
  } catch (error) {
    throw error;
  }
};

const deleteById = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    const productCategory = await productCategoryModel.findByPk(+req.params.id, {
      transaction,
    });
    if (!productCategory) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_NOT_FOUND,
        data: null,
      };
    }

    const productCount = await productModel.count({
      where: { productCategoryId: productCategory.id },
      transaction,
    });
    if (productCount > 0) {
      await transaction.rollback();
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_USED,
        message: `Cannot delete this category because ${productCount} product${
          productCount === 1 ? " is" : "s are"
        } still assigned to it. Move or delete ${
          productCount === 1 ? "that product" : "those products"
        } first.`,
        data: null,
      };
    }

    try {
      const { archiveToTrash } = require("../../helpers/trash-helper");
      await archiveToTrash({
        resourceType: "product_category",
        record: productCategory,
        req,
        transaction,
      });
    } catch (archiveError) {
      console.error(
        `[product-category delete] Failed to archive category ${productCategory.id}:`,
        archiveError.message,
      );
    }

    await productCategory.destroy({ transaction });
    await transaction.commit();
    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_DELETE_SUCCESS,
      data: null,
    };
  } catch (error) {
    await transaction.rollback();
    // DB FK RESTRICT (or leftover CASCADE environments) — never wipe products via category delete
    if (
      error?.name === "SequelizeForeignKeyConstraintError" ||
      error?.parent?.code === "ER_ROW_IS_REFERENCED_2"
    ) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_USED,
        data: null,
      };
    }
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
        message: "No category ids provided",
        data: null,
      };
    }

    const usedProductCount = await productModel.count({
      where: { productCategoryId: { [Op.in]: ids } },
    });

    if (usedProductCount > 0) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_USED,
        message:
          "Some selected categories still have products assigned and cannot be deleted. Move or delete those products first.",
        data: null,
      };
    }

    const categories = await productCategoryModel.findAll({
      where: { id: ids },
    });

    const { archiveToTrash } = require("../../helpers/trash-helper");
    for (const category of categories) {
      try {
        await archiveToTrash({
          resourceType: "product_category",
          record: category,
          req,
        });
      } catch (archiveError) {
        console.error(
          `[product-category bulk delete] Failed to archive category ${category.id}:`,
          archiveError.message,
        );
      }
      await category.destroy();
    }

    return {
      ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_DELETE_SUCCESS,
      message: `${categories.length} category(ies) deleted successfully`,
      data: null,
    };
  } catch (error) {
    if (
      error?.name === "SequelizeForeignKeyConstraintError" ||
      error?.parent?.code === "ER_ROW_IS_REFERENCED_2"
    ) {
      return {
        ...generalConstant.EN.PRODUCT_CATEGORY.PRODUCT_CATEGORY_USED,
        message:
          "Some selected categories still have products assigned and cannot be deleted. Move or delete those products first.",
        data: null,
      };
    }
    throw error;
  }
};

const updateByOrder = async (req) => {
  const transaction = await sequelize.transaction();
  try {
    const { orders } = req.body;
    await Promise.all(
      orders.map(({ id, order }) =>
        productCategoryModel.update({ order }, { where: { id }, transaction }),
      ),
    );
    await transaction.commit();
    return {
      status: 200,
      message: "Product Categories Order update successfully",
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
  updateByOrder,
  updateById,
  deleteById,
  bulkDeleteById,
};
