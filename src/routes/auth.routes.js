const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/auth.controller");

const {
  registerValidation,
  loginValidation,
} = require("../validations/auth.validation");

const validate = require("../middlewares/validation.middleware");

const { authenticate, authorize } = require("../middlewares/auth.middleware");

// REGISTER
router.post("/register", registerValidation, validate, register);

// LOGIN
router.post("/login", loginValidation, validate, login);

// PROFILE
router.get("/profile", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

// ADMIN ONLY
router.get("/admin-dashboard", authenticate, authorize("admin"), (req, res) => {
  res.json({
    success: true,
    message: "Welcome Admin",
  });
});

module.exports = router;
