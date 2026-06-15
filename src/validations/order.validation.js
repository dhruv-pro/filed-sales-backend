const { body } = require("express-validator");

exports.createOrderValidation = [
  body("customer").notEmpty().withMessage("Customer is required"),

  body("visit").notEmpty().withMessage("Visit is required"),

  body("items")
    .isArray({ min: 1 })
    .withMessage("At least one product is required"),

  body("items.*.product")
    .notEmpty()
    .withMessage("Product ID is required for each item"),

  body("items.*.quantity")
    .notEmpty()
    .withMessage("Quantity is required for each item")
    .isInt({ min: 1 })
    .withMessage("Quantity must be at least 1"),
];
