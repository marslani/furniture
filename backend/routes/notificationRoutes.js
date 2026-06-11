const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect, admin } = require('../utils/authMiddleware');

// FIX: Protected routes for admin notifications
router.get('/', protect, admin, notificationController.getNotifications);
router.get('/unread/count', protect, admin, notificationController.getUnreadCount);
router.put('/:id/read', protect, admin, notificationController.markAsRead);
router.put('/read/all', protect, admin, notificationController.markAllAsRead);
router.delete('/:id', protect, admin, notificationController.deleteNotification);

module.exports = router;
