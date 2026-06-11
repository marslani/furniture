const Notification = require('../models/Notification');

// FIX: Get all notifications for admin
exports.getNotifications = async (req, res) => {
  try {
    const { limit = 20, skip = 0 } = req.query;
    
    const notifications = await Notification.find({ adminOnly: true })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Notification.countDocuments({ adminOnly: true });

    res.json({
      notifications,
      total,
      unread: await Notification.countDocuments({ adminOnly: true, read: false })
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Get unread notification count
exports.getUnreadCount = async (req, res) => {
  try {
    const unread = await Notification.countDocuments({ 
      adminOnly: true, 
      read: false 
    });
    res.json({ unread });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { 
        read: true,
        readAt: new Date()
      },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { adminOnly: true, read: false },
      { 
        read: true,
        readAt: new Date()
      }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Create notification (internal use)
exports.createNotification = async (type, title, message, data = {}) => {
  try {
    const notification = await Notification.create({
      type,
      title,
      message,
      data,
      adminOnly: true
    });
    return notification;
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
};

// FIX: Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndDelete(id);
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
