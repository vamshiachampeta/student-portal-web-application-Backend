
const express = require("express");
const router = express.Router();

const { getAllStudents } = require("../controllers/studentController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Only professors and admins can view registered students
router.get(
  "/",
  protect,
  authorizeRoles("professor", "admin"),
  getAllStudents
);

module.exports = router;