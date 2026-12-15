const inventoryService = require("../services/inventory-service");
const responseHelper = require("../../helpers/response-helper");
const logger = require("../../configs/logger");

const list = async (req, res, next) => {
  try {
    const result = await inventoryService.listStock(req);
    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (err) {
    logger.error(err);
    next(err);
  }
};

const summary = async (req, res, next) => {
  try {
    const result = await inventoryService.summary(req);
    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (err) {
    logger.error(err);
    next(err);
  }
};

const movements = async (req, res, next) => {
  try {
    const result = await inventoryService.listMovements(req);
    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (err) {
    logger.error(err);
    next(err);
  }
};

const adjust = async (req, res, next) => {
  try {
    const result = await inventoryService.adjustStock(req);
    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (err) {
    logger.error(err);
    next(err);
  }
};

const bulkUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return responseHelper.sendResponse(
        res,
        400,
        false,
        null,
        { file: "No file uploaded" },
        "Please upload an Excel or CSV file",
      );
    }

    const result = await inventoryService.bulkUpload(req);
    return responseHelper.sendResponse(
      res,
      result.status,
      result.success,
      result.data,
      result.errors,
      result.message,
      result.token,
    );
  } catch (err) {
    logger.error(err);
    next(err);
  }
};

module.exports = {
  list,
  summary,
  movements,
  adjust,
  bulkUpload,
};
