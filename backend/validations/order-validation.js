"use strict";
const joi = require("joi");
const httpStatus = require("http-status");
const responseHelper = require("../helpers/response-helper");
const messageConstant = require("../constants/message-constant");
const isEmpty = require("../helpers/is-empty-helper");

const { validateRequestBody } = require("../helpers/validator-helper");

const createOrderValidation = async (req, res, next) => {
  let joiModel = joi.object({
    saleType: joi
      .string()
      .valid("in_store", "pickup")
      .default("in_store")
      .messages({
        "any.only": "Sale type must be one of: in_store, pickup",
      }),
    customerName: joi.string().max(255).default("Walk-in Customer"),
    customerPhone: joi
      .string()
      .trim()
      .pattern(/^[0-9]{10}$/)
      .optional()
      .allow("", null)
      .messages({
        "string.pattern.base": "Phone must be exactly 10 digits",
      }),
    customerDetails: joi
      .object({
        firstName: joi.string().min(2).max(255).optional(),
        lastName: joi.string().min(2).max(255).optional(),
        name: joi.string().min(2).max(255).optional(),
        email: joi.string().email().optional(),
        mobileNo: joi.string().min(10).max(20).optional(),
        phone: joi.string().min(10).max(20).optional(),
      })
      .optional(),
    orderItems: joi
      .array()
      .items(
        joi
          .object({
            quantity: joi.number().integer().min(1).required(),
            specialInstructions: joi.string().allow("").max(500).optional(),
            departmentId: joi.number().integer().required(),
            discount: joi.number().min(0).optional(),
            discountPercentage: joi.number().min(0).max(100).optional(),
            addons: joi
              .array()
              .items(
                joi.object({
                  addonId: joi.number().integer().required(),
                  quantity: joi.number().integer().min(1).required(),
                  specialInstructions: joi
                    .string()
                    .allow("")
                    .max(500)
                    .optional(),
                }),
              )
              .optional(),
            productId: joi.number().integer(),
            productVariantId: joi
              .number()
              .integer()
              .positive()
              .allow(null)
              .optional(),
            openItemId: joi.number().integer(),
          })
          .xor("productId", "openItemId"),
      )
      .min(1)
      .required()
      .messages({
        "array.min": "Sale must contain at least one item",
        "object.xor":
          "Each sale item must specify exactly one of productId or openItemId",
      }),
    paymentMethod: joi.string().valid("cash", "card", "online").optional(),
    saleNote: joi.string().allow("", null).optional(),
  });

  const errors = await validateRequestBody(req, res, joiModel);
  if (!isEmpty(errors)) {
    const details = Array.isArray(errors)
      ? errors.join(", ")
      : typeof errors === "string"
        ? errors
        : "Checkout request validation failed";
    return responseHelper.sendResponse(
      res,
      httpStatus.BAD_REQUEST,
      false,
      null,
      errors,
      details,
      null,
    );
  }
  return next();
};

const addItemsToOrderValidation = async (req, res, next) => {
  let joiModel = joi.object({
    orderItems: joi
      .array()
      .items(
        joi.object({
          productId: joi.number().integer().required(),
          productVariantId: joi
            .number()
            .integer()
            .positive()
            .allow(null)
            .optional(),
          quantity: joi.number().integer().min(1).required(),
          specialInstructions: joi.string().max(500).optional(),
          departmentId: joi.number().integer().optional(),
        }),
      )
      .min(1)
      .required(),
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
  return next();
};

const updateOrderStatusValidation = async (req, res, next) => {
  let joiModel = joi
    .object({
      status: joi
        .string()
        .valid(
          "pending",
          "prepared",
          "confirmed",
          "preparing",
          "ready",
          "completed",
          "cancelled",
        )
        .optional(),
      paymentStatus: joi.string().valid("pending", "paid", "failed").optional(),
      paymentMethod: joi.string().valid("cash", "card", "online").optional(),
      customerId: joi.number().positive().allow(null).optional(),
      customerName: joi.string().max(255).allow("").optional(),
      customerPhone: joi.string().max(50).allow("", null).optional(),
    })
    .min(1);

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
  return next();
};

const updateOrderItemStatusValidation = async (req, res, next) => {
  let joiModel = joi.object({
    status: joi
      .string()
      .valid("pending", "preparing", "ready", "served")
      .required(),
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
  return next();
};

const updateOrderItemsValidation = async (req, res, next) => {
  const existingItemSchema = joi.object({
    id: joi.number().positive().required(),
    quantity: joi.number().integer().min(1).required(),
    specialInstructions: joi.string().allow("").max(500).optional(),
    departmentId: joi.number().integer().allow(null).optional(),
    discount: joi.number().min(0).optional(),
    discountPercentage: joi.number().min(0).max(100).optional(),
    lineTotal: joi.number().min(0).optional(),
    addons: joi
      .array()
      .items(
        joi.object({
          addonId: joi.number().integer().required(),
          quantity: joi.number().integer().min(1).required(),
          specialInstructions: joi.string().allow("").max(500).optional(),
        }),
      )
      .optional(),
    productId: joi.number().integer().optional(),
    openItemId: joi.number().integer().optional(),
  });

  const newItemSchema = joi
    .object({
      quantity: joi.number().integer().min(1).required(),
      specialInstructions: joi.string().allow("").max(500).optional(),
      departmentId: joi.number().integer().allow(null).optional(),
      discount: joi.number().min(0).optional(),
      discountPercentage: joi.number().min(0).max(100).optional(),
      lineTotal: joi.number().min(0).optional(),
      addons: joi
        .array()
        .items(
          joi.object({
            addonId: joi.number().integer().required(),
            quantity: joi.number().integer().min(1).required(),
            specialInstructions: joi
              .string()
              .allow("")
              .max(500)
              .optional(),
          }),
        )
        .optional(),
      productId: joi.number().integer(),
      productVariantId: joi
        .number()
        .integer()
        .positive()
        .allow(null)
        .optional(),
      openItemId: joi.number().integer(),
    })
    .xor("productId", "openItemId");

  const joiModel = joi.object({
    orderItems: joi
      .array()
      .items(joi.alternatives().try(existingItemSchema, newItemSchema))
      .min(1)
      .required()
      .messages({
        "array.min": "Sale must contain at least one item",
        "object.xor":
          "Each sale item must specify exactly one of productId or openItemId",
      }),
    paymentMethod: joi.string().valid("cash", "card", "online").optional(),
    saleNote: joi.string().allow("", null).optional(),
    saleType: joi.string().valid("in_store", "pickup").default("in_store"),
    customerName: joi.string().max(255).optional(),
    customerPhone: joi
      .string()
      .trim()
      .pattern(/^[0-9]{10}$/)
      .optional()
      .allow("", null)
      .messages({
        "string.pattern.base": "Phone must be exactly 10 digits",
      }),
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
  return next();
};

const bulkServeOrderItemsValidation = async (req, res, next) => {
  let joiModel = joi.object({
    orderItemIds: joi.array().items(joi.number().integer()).min(1).required(),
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
  return next();
};

const updateOrderItemsStatusValidation = async (req, res, next) => {
  let joiModel = joi.object({
    orderItemIds: joi.number().positive().required(),
    status: joi
      .string()
      .valid(
        "pending",
        "preparing",
        "ready",
        "served",
        "completed",
        "cancelled",
      )
      .required(),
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
  return next();
};

const checkoutOrderValidation = async (req, res, next) => {
  const checkoutDiscountField = {
    discountAmount: joi.number().min(0).precision(2).optional(),
  };

  const customerCheckoutFields = {
    customerId: joi.number().positive().optional(),
    customerName: joi.string().max(255).optional(),
    customerPhone: joi
      .string()
      .trim()
      .pattern(/^[0-9]{10}$/)
      .optional()
      .allow("", null)
      .messages({
        "string.pattern.base": "Phone must be exactly 10 digits",
      }),
  };

  const splitPaymentsField = joi
    .array()
    .items(
      joi
        .object({
          paymentMethod: joi
            .string()
            .valid("cash", "card", "online")
            .required(),
          amount: joi.number().positive().required(),
          accountId: joi.number().positive().required(),
        })
        .unknown(false),
    )
    .min(1)
    .required();

  // Accept every split-payment shape: single order, selected items, or table checkout-all.
  const splitCheckoutSchema = joi
    .object({
      orderId: joi.number().positive().optional(),
      orderItemIds: joi
        .array()
        .items(joi.number().positive())
        .min(1)
        .optional(),
      checkoutAll: joi.valid(true).optional(),
      payments: splitPaymentsField,
      sessionId: joi.string().uuid({ version: "uuidv4" }).optional(),
      ...customerCheckoutFields,
      ...checkoutDiscountField,
    })
    .required()
    .unknown(false)
    .xor("orderId", "orderItemIds", "checkoutAll");

  const checkoutAllSchema = joi
    .object({
      checkoutAll: joi.valid(true).required(),
      sessionId: joi.string().uuid({ version: "uuidv4" }).required(),
      paymentMethod: joi.string().valid("cash", "card", "online").required(),
      cashOrCredit: joi.string().valid("cash", "credit").required(),
      accountId: joi.number().positive().optional(),
      paidAmount: joi.number().positive().optional(),
      ...customerCheckoutFields,
      ...checkoutDiscountField,
    })
    .required()
    .unknown(false);

  const takeawayCheckoutSchema = joi
    .object({
      orderId: joi.number().positive().required(),
      paymentMethod: joi.string().valid("cash", "card", "online").required(),
      cashOrCredit: joi.string().valid("cash", "credit").optional(),
      accountId: joi.number().positive().optional(),
      paidAmount: joi.number().positive().optional(),
      ...customerCheckoutFields,
      ...checkoutDiscountField,
    })
    .required()
    .unknown(false);

  const selectiveCheckoutSchema = joi
    .object({
      orderItemIds: joi
        .array()
        .items(joi.number().positive())
        .min(1)
        .required(),
      paymentMethod: joi.string().valid("cash", "card", "online").required(),
      cashOrCredit: joi.string().valid("cash", "credit").optional(),
      accountId: joi.number().positive().optional(),
      ...customerCheckoutFields,
      ...checkoutDiscountField,
    })
    .required()
    .unknown(false);

  const joiModel = joi
    .alternatives()
    .try(
      splitCheckoutSchema,
      checkoutAllSchema,
      takeawayCheckoutSchema,
      selectiveCheckoutSchema,
    )
    .messages({
      "alternatives.match":
        "Invalid payload — must match one of the valid checkout types.",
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
  return next();
};

module.exports = {
  createOrderValidation,
  addItemsToOrderValidation,
  updateOrderStatusValidation,
  updateOrderItemStatusValidation,
  updateOrderItemsValidation,
  bulkServeOrderItemsValidation,
  updateOrderItemsStatusValidation,
  checkoutOrderValidation,
};
