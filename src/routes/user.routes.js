const express = require("express");

const router = express.Router();

const { authenticate, authorize } = require("../middlewares/auth.middleware");

const validate = require("../middlewares/validation.middleware");

const { createUserValidation } = require("../validations/user.validation");

const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");

router.post(
  "/",
  authenticate,
  authorize("admin"),
  createUserValidation,
  validate,
  createUser,
);

router.get("/", authenticate, getUsers);

router.get("/:id", authenticate, getUserById);

router.put("/:id", authenticate, authorize("admin"), updateUser);

router.delete("/:id", authenticate, authorize("admin"), deleteUser);

module.exports = router;
