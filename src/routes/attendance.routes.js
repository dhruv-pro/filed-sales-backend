const express = require("express");

const router = express.Router();
const { authenticate } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");
const {
  checkInValidation,
  checkOutValidation,
} = require("../validations/attendance.validation");

const {
  checkIn,
  checkOut,
  getMyAttendance,
  startBreak,
  endBreak,
  getTodayAttendance,
} = require("../controllers/attendance.controller");
const authorize = require("../middlewares/role.middleware");

router.post(
  "/check-in",
  authenticate,
  authorize("employee", "manager"),
  checkInValidation,
  validate,
  checkIn,
);

router.post(
  "/check-out",
  authenticate,
  authorize("employee", "manager"),
  checkOutValidation,
  validate,
  checkOut,
);
router.post(
  "/start-break",
  authenticate,
  authorize("employee", "manager"),
  startBreak,
);

router.post(
  "/end-break",
  authenticate,
  authorize("employee", "manager"),
  endBreak,
);

router.get("/my-attendance", authenticate, getMyAttendance);
router.get(
  "/today",
  authenticate,
  authorize("employee", "manager"),
  getTodayAttendance,
);

module.exports = router;
