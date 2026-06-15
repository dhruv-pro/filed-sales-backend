const { body } = require("express-validator");

exports.createCustomerValidation = [
  body("customerCode")
    .trim()
    .notEmpty()
    .withMessage("Customer code is required"),

  body("customerName")
    .trim()
    .notEmpty()
    .withMessage("Customer name is required"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone is required")
    .isNumeric()
    .withMessage("Phone must contain only digits")
    .isLength({ min: 10, max: 10 })
    .withMessage("Phone must be 10 digits"),

  body("address").trim().notEmpty().withMessage("Address is required"),
];
