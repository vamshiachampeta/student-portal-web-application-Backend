
const express = require("express");
const router = express.Router();

const {
  enrollStudent,
  getMyEnrollments,
  updateEnrollmentStatus,
} = require("../controllers/enrollmentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Students can submit enrollment requests
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  enrollStudent
);

// Students can view their own enrollments
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyEnrollments
);

// Professors and admins can approve or reject enrollment requests
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("professor", "admin"),
  updateEnrollmentStatus
);

module.exports = router;