
const express = require("express");
const router = express.Router();

const {
  addGrade,
  getMyGrades,
  getAllGrades,
} = require("../controllers/gradeController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Professors and admins can add grades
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

// Professors and admins can view student grades
router.get(
  "/all",
  protect,
  authorizeRoles("professor", "admin"),
  getAllGrades
);

module.exports = router;
