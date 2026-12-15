const router = require("express").Router();
const uploaderHelper = require("../../utils/multer");
const {
  authentication,
  authorization,
} = require("../../middlewares/auth-middleware");
const {
  paginationValidation,
  idValidation,
  bulkIdsValidation,
} = require("../../validations/common-validation");
const {
  productPostValidation,
  productPutValidation,
  orderPutValidation,
} = require("../../validations/product-validation");

// Configure multer for Excel file uploads
const uploadExcel = uploaderHelper.uploadXlsxDoc("excel", "single", "file");

const {
  create,
  list,
  getById,
  getByBarcode,
  update,
  deleteProduct,
  bulkDelete,
  updateByOrder,
  importFromExcel,
} = require("../controllers/product-controller");

router.post("/", authentication, authorization, productPostValidation, create);
router.get("/list", paginationValidation, list);
router.get(
  "/barcode/:code",
  authentication,
  authorization,
  getByBarcode,
);
router.get("/:id", idValidation, getById);
router.put(
  "/update-order",
  authentication,
  authorization,
  orderPutValidation,
  updateByOrder,
);
router.put(
  "/:id",
  authentication,
  authorization,
  idValidation,
  productPutValidation,
  update,
);

router.delete(
  "/bulk-delete",
  authentication,
  authorization,
  bulkIdsValidation,
  bulkDelete,
);

router.delete(
  "/:id",
  authentication,
  authorization,
  idValidation,
  deleteProduct,
);

// Import products from Excel
router.post(
  "/import",
  authentication,
  authorization,
  uploadExcel,
  importFromExcel,
);

module.exports = router;
