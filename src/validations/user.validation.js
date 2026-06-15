const { body } = require("express-validator");

exports.createUserValidation = [
  body("firstName").trim().notEmpty().withMessage("First Name is required"),

  body("lastName").trim().notEmpty().withMessage("Last Name is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Valid Email required")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),

  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(["admin", "manager", "employee"])
    .withMessage("Invalid role"),
];
