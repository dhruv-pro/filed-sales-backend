const express = require("express");

const router = express.Router();

const { authenticate, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");
const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customer.controller");

const {
  createCustomerValidation,
} = require("../validations/customer.validation");

router.post(
  "/",
  authenticate,
  authorize("admin", "manager"),
  createCustomerValidation,
  validate,
  createCustomer,
);
router.get("/:id", authenticate, getCustomerById);

router.put("/:id", authenticate, authorize("admin", "manager"), updateCustomer);

router.delete("/:id", authenticate, authorize("admin"), deleteCustomer);

router.get("/", authenticate, getCustomers);

module.exports = router;
