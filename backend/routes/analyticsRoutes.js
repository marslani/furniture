const express = require('express');
const router = express.Router();
const { getDashboard, exportData } = require('../controllers/analyticsController');
const { protect, admin } = require('../utils/authMiddleware');

// public for now, could be protected
router.get('/dashboard', protect, admin, getDashboard);
router.get('/export/:type', protect, admin, exportData);

module.exports = router;
