const express = require('express');
const router = express.Router();
const { getStats, getRecentOrders, getMonthlySales } = require('../controllers/dashboardController');
const { protect, admin } = require('../utils/authMiddleware');

// all dashboard routes require admin privileges
router.get('/stats', protect, admin, getStats);
router.get('/recent-orders', protect, admin, getRecentOrders);
router.get('/monthly-sales', protect, admin, getMonthlySales);

module.exports = router;