const express = require("express");
const router = express.Router();

const {
  sendMessage,
  getMessages,
} = require("../controllers/messageController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Logged-in students and professors can send messages
router.post(
  "/",
  protect,
  authorizeRoles("student", "professor"),
  sendMessage
);

// Get messages for the logged-in user
router.get(
  "/",
  protect,
  authorizeRoles("student", "professor"),
  getMessages
);

module.exports = router;