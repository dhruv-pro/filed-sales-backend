const express = require("express");
const router = express.Router();

const { authenticate, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");

const {
  createProductValidation,
} = require("../validations/product.validation");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

router.post(
  "/",
  authenticate,
  authorize("admin", "manager"),
  createProductValidation,
  validate,
  createProduct,
);

router.get("/", authenticate, getProducts);

router.get("/:id", authenticate, getProductById);

router.put("/:id", authenticate, authorize("admin", "manager"), updateProduct);

router.delete("/:id", authenticate, authorize("admin"), deleteProduct);

module.exports = router;
