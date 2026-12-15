const { Op } = require("sequelize");
const {
  customerModel,
  orderModel,
  orderItemModel,
  productModel,
  openItemModel,
  sequelize,
} = require("../../models");
const paginate = require("../../utils/paginate");

const create = async (req) => {
  try {
    const payload = { ...req.body };

    if (
      payload.lastName == null ||
      (typeof payload.lastName === "string" &&
        (!payload.lastName.trim() ||
          payload.lastName.trim().toLowerCase() === "null"))
    ) {
      payload.lastName = null;
    }

    if (
      payload.email == null ||
      (typeof payload.email === "string" &&
        (!payload.email.trim() ||
          payload.email.trim().toLowerCase() === "null"))
    ) {
      payload.email = null;
    }

    const result = await customerModel.create(payload);
    if (!result) {
      return {
        status: 500,
        success: false,
        message: `Customer create failed`,
      };
    }
    return {
      status: 200,
      success: true,
      message: `Customer create successfully`,
      data: result,
    };
  } catch (error) {
    throw error;
  }
};

const list = async (req) => {
  try {
    let { limit, page, firstName, phone, email, isCombo } = req.query;
    const filters = {};
    const include = [];

    const isComboSearch = isCombo === "true";

    if (isComboSearch && phone) {
      const searchTerm = `%${phone.trim()}%`;
      filters[Op.or] = [
        { firstName: { [Op.like]: searchTerm } },
        { lastName: { [Op.like]: searchTerm } },
        { email: { [Op.like]: searchTerm } },
        { mobileNo: { [Op.like]: searchTerm } },
        sequelize.where(
          sequelize.fn(
            "CONCAT",
            sequelize.col("firstName"),
            " ",
            sequelize.col("lastName"),
          ),
          { [Op.like]: searchTerm },
        ),
      ];
    } else {
      // Individual field filters
      if (firstName) {
        filters.firstName = { [Op.like]: `%${firstName.trim()}%` };
      }
      if (phone) {
        filters.mobileNo = { [Op.like]: `%${phone.trim()}%` };
      }
      if (email) {
        filters.email = { [Op.like]: `%${email.trim()}%` };
      }
    }

    const result = await paginate(customerModel, {
      limit,
      page,
      filters,
      include,
    });

    if (!result) {
      return {
        status: 500,
        success: false,
        message: `Customer List Failed`,
      };
    }
    return {
      status: 200,
      success: true,
      message: `Customer List successfully`,
      data: result,
    };
  } catch (error) {
    throw error;
  }
};

const getById = async (req) => {
  try {
    const result = await customerModel.findByPk(+req.params.id, {
      include: [
        {
          model: orderModel,
          as: "orders",
          include: [
            {
              model: orderItemModel,
              as: "orderItems",
              include: [
                {
                  model: productModel,
                  as: "product",
                },
                {
                  model: openItemModel,
                  as: "openItem",
                },
              ],
            },
          ],
        },
      ],
    });
    if (!result) {
      return {
        status: 404,
        success: false,
        message: `Customer Not Found`,
        data: null,
      };
    }
    return {
      status: 200,
      success: true,
      message: `Customer Get successfully`,
      data: result,
    };
  } catch (error) {
    throw error;
  }
};

const updateById = async (req) => {
  try {
    const result = await customerModel.findByPk(+req.params.id);
    if (!result) {
      return {
        status: 404,
        success: false,
        message: `Customer Not Found`,
        data: null,
      };
    }

    const payload = { ...req.body };

    if (
      Object.prototype.hasOwnProperty.call(payload, "lastName") &&
      (payload.lastName == null ||
        (typeof payload.lastName === "string" &&
          (!payload.lastName.trim() ||
            payload.lastName.trim().toLowerCase() === "null")))
    ) {
      payload.lastName = null;
    }

    if (
      Object.prototype.hasOwnProperty.call(payload, "email") &&
      (payload.email == null ||
        (typeof payload.email === "string" &&
          (!payload.email.trim() ||
            payload.email.trim().toLowerCase() === "null")))
    ) {
      payload.email = null;
    }

    const updated = await result.update(payload);
    if (!updated) {
      return {
        status: 500,
        success: false,
        message: `Customer create failed`,
        data: null,
      };
    }
    return {
      status: 200,
      success: true,
      message: `Customer create success`,
      data: null,
    };
  } catch (error) {
    throw error;
  }
};

const deleteById = async (req) => {
  try {
    const result = await customerModel.findByPk(+req.params.id);
    if (!result) {
      return {
        status: 404,
        success: false,
        message: `Customer Not Found`,
        data: null,
      };
    }

    const { archiveToTrash } = require("../../helpers/trash-helper");
    await archiveToTrash({ resourceType: "customer", record: result, req });
    const deleted = await result.destroy();
    if (!deleted) {
      return {
        status: 500,
        success: false,
        message: `Customer Not Deleted`,
        data: null,
      };
    }
    return {
      status: 200,
      success: true,
      message: `Customer Deleted Successfully`,
      data: null,
    };
  } catch (error) {
    throw error;
  }
};

module.exports = { create, getById, list, deleteById, updateById };
