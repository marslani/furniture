const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');

// POST /api/auth/login
router.post('/login', [
  body('email').trim().notEmpty().escape(),
  body('password').isLength({ min: 6 })
], validateInput, authController.login);

// POST /api/auth/logout
router.post('/logout', protect, authController.logout);

// GET /api/auth/me (current authenticated user)
router.get('/me', protect, authController.me);

// POST /api/auth/refresh (issue new access token using refresh token cookie)
router.post('/refresh', authController.refresh);

module.exports = router;
