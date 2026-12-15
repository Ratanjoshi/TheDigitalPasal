const joi = require("joi");
const httpStatus = require("http-status");
const isEmpty = require("../helpers/is-empty-helper");
const responseHelper = require("../helpers/response-helper");
const messageConstant = require("../constants/message-constant");
const { validateRequestBody } = require("../helpers/validator-helper");

const adjustStockValidation = async (req, res, next) => {
  const schema = joi
    .object({
      productId: joi.number().integer().positive().required(),
      productVariantId: joi
        .number()
        .integer()
        .positive()
        .allow(null)
        .optional(),
      type: joi
        .string()
        .valid("received", "returned", "damaged", "shrinkage", "recount")
        .required(),
      quantity: joi.number().integer().min(0).required(),
      note: joi.string().max(500).allow("", null).optional(),
    })
    .custom((value, helpers) => {
      if (value.type !== "recount" && Number(value.quantity) <= 0) {
        return helpers.message("Quantity must be greater than 0");
      }
      return value;
    });

  const errors = await validateRequestBody(req, res, schema);
  if (!isEmpty(errors)) {
    return responseHelper.sendResponse(
      res,
      httpStatus.BAD_REQUEST,
      false,
      null,
      errors,
      messageConstant.EN.INPUT_ERROR,
      null,
    );
  }
  return next();
};

module.exports = {
  adjustStockValidation,
};
