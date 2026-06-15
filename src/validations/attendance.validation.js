const { body } = require("express-validator");

exports.checkInValidation = [
  body("location")
    .isObject()
    .notEmpty()
    .withMessage("Location is required for check-in"),
  body("location.latitude")
    .isNumeric()
    .withMessage("Latitude is required for check-in"),
  body("location.longitude")
    .isNumeric()
    .withMessage("Longitude is required for check-in"),
];

exports.checkOutValidation = [
  body("location")
    .isObject()
    .notEmpty()
    .withMessage("Location is required for check-out"),
  body("location.latitude")
    .isNumeric()
    .withMessage("Latitude is required for check-out"),
  body("location.longitude")
    .isNumeric()
    .withMessage("Longitude is required for check-out"),
];
