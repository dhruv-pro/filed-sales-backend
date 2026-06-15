const { body } = require("express-validator");

exports.createProductValidation = [
  body("sku").trim().notEmpty().withMessage("SKU is required"),

  body("productName").trim().notEmpty().withMessage("Product name is required"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .isFloat({ min: 0.01 })
    .withMessage("Price must be at least 0.01"),

  body("stock")
    .notEmpty()
    .withMessage("Stock is required")
    .isInt({ min: 0 })
    .withMessage("Stock cannot be negative"),
];
