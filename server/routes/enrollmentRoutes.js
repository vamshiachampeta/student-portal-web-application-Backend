
const express = require("express");
const router = express.Router();

const {
  enrollStudent,
  getMyEnrollments,
  updateEnrollmentStatus,
  getAllEnrollments,
} = require("../controllers/enrollmentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Students register for courses
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  enrollStudent
);

// Students view their own enrollments
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyEnrollments
);

// Professors and admins view enrollment requests
router.get(
  "/all",
  protect,
  authorizeRoles("professor", "admin"),
  getAllEnrollments
);

// Professors and admins approve or reject requests
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("professor", "admin"),
  updateEnrollmentStatus
);

module.exports = router;
