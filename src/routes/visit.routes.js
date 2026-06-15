const express = require("express");

const router = express.Router();

const { authenticate, authorize } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validation.middleware");
const upload = require("../middlewares/upload.middleware");

const { createVisitValidation } = require("../validations/visit.validation");

const {
  createVisit,
  completeVisit,
  getMyVisits,
  uploadVisitPhoto,
  uploadVisitSelfie,
  getVisitById,
  getAllVisits,
} = require("../controllers/visit.controller");

router.post(
  "/",
  authenticate,
  authorize("employee", "manager"),
  createVisitValidation,
  validate,
  createVisit,
);

router.put(
  "/:id/complete",
  authenticate,
  authorize("employee", "manager"),
  completeVisit,
);

router.get("/my-visits", authenticate, getMyVisits);

router.post(
  "/:id/photos",
  authenticate,
  upload.single("photo"),
  uploadVisitPhoto,
);

router.post(
  "/:id/selfie",
  authenticate,
  authorize("employee", "manager"),
  upload.single("selfie"),
  uploadVisitSelfie,
);

router.get("/", authenticate, authorize("admin", "manager"), getAllVisits);

router.get("/:id", authenticate, getVisitById);

module.exports = router;
