const express = require("express");
const router = express.Router();

const {
  addGrade,
  getMyGrades,
} = require("../controllers/gradeController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Only professors and admins can add grades
router.post(
  "/",
  protect,
  authorizeRoles("professor", "admin"),
  addGrade
);

// Students can view their own grades
router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyGrades
);

module.exports = router;