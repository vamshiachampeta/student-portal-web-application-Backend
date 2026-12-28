const express = require("express");
const router = express.Router();

const {
  getCourses,
  getCourseById,
  createCourse,
} = require("../controllers/courseController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Get all courses
router.get("/", getCourses);

// Get one course by ID
router.get("/:id", getCourseById);

// Only professors and admins can create courses
router.post(
  "/",
  protect,
  authorizeRoles("professor", "admin"),
  createCourse
);

module.exports = router;