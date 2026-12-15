const joi = require("joi");
const httpStatus = require("http-status");
const responseHelper = require("../helpers/response-helper");
const { validateRequestBody } = require("../helpers/validator-helper");
const messageConstant = require("../constants/message-constant");
const isEmpty = require("../helpers/is-empty-helper");

const emailSchema = joi
  .string()
  .trim()
  .email({ tlds: { allow: false } })
  .label("email");

const mobileSchema = joi
  .string()
  .trim()
  .pattern(/^[0-9]{10}$/)
  .messages({
    "string.pattern.base":
      "Mobile number must be a valid 10-digit phone number",
  })
  .label("mobileNo");

const createValidation = async (req, res, next) => {
  const joiModel = joi.object({
    email: emailSchema.optional().allow("", null),
    firstName: joi.string().trim().required().label("firstName"),
    lastName: joi.string().trim().optional().allow("", null).label("lastName"),
    mobileNo: mobileSchema.required(),
    password: joi.string().optional().min(1).label("password"),
  });

  const errors = await validateRequestBody(req, res, joiModel);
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

  if (typeof req.body.email === "string" && req.body.email.trim() === "") {
    req.body.email = null;
  }
  if (typeof req.body.lastName === "string" && req.body.lastName.trim() === "") {
    req.body.lastName = null;
  }

  return next();
};

const updateValidation = async (req, res, next) => {
  const joiModel = joi.object({
    email: emailSchema.optional().allow("", null),
    password: joi.string().optional().min(1).label("password"),
    firstName: joi.string().trim().optional().label("firstName"),
    lastName: joi.string().trim().optional().allow("", null).label("lastName"),
    mobileNo: mobileSchema.optional(),
  });

  const errors = await validateRequestBody(req, res, joiModel);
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

  if (typeof req.body.email === "string" && req.body.email.trim() === "") {
    req.body.email = null;
  }
  if (typeof req.body.lastName === "string" && req.body.lastName.trim() === "") {
    req.body.lastName = null;
  }

  return next();
};

module.exports = {
  createValidation,
  updateValidation,
};
