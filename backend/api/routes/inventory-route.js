const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  authentication,
  authorization,
} = require("../../middlewares/auth-middleware");
const { paginationValidation } = require("../../validations/common-validation");
const { adjustStockValidation } = require("../../validations/inventory-validation");
const {
  list,
  summary,
  movements,
  adjust,
  bulkUpload,
} = require("../controllers/inventory-controller");

const excelDir = path.join(process.cwd(), "excel");
if (!fs.existsSync(excelDir)) {
  fs.mkdirSync(excelDir, { recursive: true });
}

const inventoryUpload = multer({
  storage: multer.diskStorage({
    destination: excelDir,
    filename: (_req, file, cb) => {
      const randomString = Math.random().toString(36).substring(2, 10);
      const parseName = file.originalname
        .replace(/[\\/&?$%]/g, "")
        .replace(/\s+/g, "_");
      cb(null, `${Date.now()}-${randomString}-${parseName}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const allowed = new Set([
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
      "application/csv",
      "text/plain",
    ]);
    const ext = path.extname(file.originalname || "").toLowerCase();
    const okExt = [".xlsx", ".xls", ".csv"].includes(ext);
    if (allowed.has(file.mimetype) || okExt) {
      return cb(null, true);
    }
    return cb(new Error("Only .xlsx, .xls, or .csv files are allowed"));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
}).single("file");

router.get(
  "/list",
  authentication,
  authorization,
  paginationValidation,
  list,
);
router.get("/summary", authentication, authorization, summary);
router.get(
  "/movements",
  authentication,
  authorization,
  paginationValidation,
  movements,
);
router.post(
  "/adjust",
  authentication,
  authorization,
  adjustStockValidation,
  adjust,
);
router.post(
  "/bulk-upload",
  authentication,
  authorization,
  (req, res, next) => {
    inventoryUpload(req, res, (error) => {
      if (error) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res
            .status(413)
            .json({ message: "File size must not exceed 10MB" });
        }
        return res.status(400).json({ message: error.message });
      }
      return next();
    });
  },
  bulkUpload,
);

module.exports = router;
