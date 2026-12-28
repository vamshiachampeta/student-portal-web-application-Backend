const express = require("express");
const router = express.Router();

const {
  createNotification,
  getMyNotifications,
  markNotificationAsRead,
} = require("../controllers/notificationController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Only admins can create notifications
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createNotification
);

// Get logged-in user's notifications
router.get(
  "/my",
  protect,
  getMyNotifications
);

// Mark a notification as read
router.patch(
  "/:id/read",
  protect,
  markNotificationAsRead
);

module.exports = router;