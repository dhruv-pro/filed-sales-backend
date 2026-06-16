const express = require("express");

const router = express.Router();

const { authenticate } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");

const { createOrderValidation } = require("../validations/order.validation");

const {
  createOrder,
  getOrders,
  updateOrderStatus,
  deleteOrder,
} = require("../controllers/order.controller");

router.post("/", authenticate, createOrderValidation, validate, createOrder);

router.get("/", authenticate, getOrders);

router.put("/:id/status", authenticate, updateOrderStatus);

router.delete("/:id", authenticate, deleteOrder);

module.exports = router;
