const express = require("express");

const router = express.Router();

const {
  getAttendanceReport,
  getVisitReport,
  getSalesReport,
  getEmployeePerformance,
} = require("../controllers/report.controller");

const { authenticate, authorize } = require("../middlewares/auth.middleware");

router.get(
  "/attendance",
  authenticate,
  authorize("admin", "manager"),
  getAttendanceReport,
);

router.get(
  "/visits",
  authenticate,
  authorize("admin", "manager"),
  getVisitReport,
);

router.get(
  "/sales",
  authenticate,
  authorize("admin", "manager"),
  getSalesReport,
);

router.get(
  "/employee-performance",
  authenticate,
  authorize("admin", "manager"),
  getEmployeePerformance,
);

module.exports = router;
