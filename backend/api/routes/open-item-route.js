const router = require("express").Router();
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
  openItemPostValidation,
  openItemPutValidation,
} = require("../../validations/open-item-validation");

const {
  create,
  list,
  getById,
  update,
  deleteOpenItem,
  bulkDelete,
} = require("../controllers/open-item-controller");

router.post("/", authentication, authorization, openItemPostValidation, create);
router.get("/list", paginationValidation, list);
router.get("/:id", idValidation, getById);
router.put(
  "/:id",
  authentication,
  authorization,
  idValidation,
  openItemPutValidation,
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
  deleteOpenItem,
);

module.exports = router;
