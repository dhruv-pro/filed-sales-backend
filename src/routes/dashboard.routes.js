const express = require("express");

const router = express.Router();

const { authenticate, authorize } = require("../middlewares/auth.middleware");

const {
  getSummary,
  getAttendanceStats,
  getTopSales,
  getRecentOrders,
  getDashboard,
} = require("../controllers/dashboard.controller");

router.get("/summary", authenticate, authorize("admin", "manager"), getSummary);

router.get(
  "/attendance",
  authenticate,
  authorize("admin", "manager"),
  getAttendanceStats,
);

router.get(
  "/top-sales",
  authenticate,
  authorize("admin", "manager"),
  getTopSales,
);

router.get(
  "/recent-orders",
  authenticate,
  authorize("admin", "manager"),
  getRecentOrders,
);

router.get("/", authenticate, authorize("admin", "manager"), getDashboard);

module.exports = router;
