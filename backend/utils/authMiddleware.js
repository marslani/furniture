const { verifyAccessToken } = require('./jwt');
const User = require('../models/User');

// middleware to protect routes using access token (header or cookie)
exports.protect = async (req, res, next) => {
  let token = null;

  // check Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    token = authHeader.split(' ')[1];
  }

  // fallback to cookie
  if (!token && req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return res.status(401).json({
      message: 'Not authorized, token missing',
      error: 'NO_TOKEN'
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = await User.findById(decoded.id).select('-password -refreshToken');

    if (!req.user) {
      return res.status(401).json({
        message: 'User not found',
        error: 'USER_NOT_FOUND'
      });
    }

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token expired',
        error: 'TOKEN_EXPIRED',
        expiredAt: err.expiredAt
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Invalid token',
        error: 'JWT_ERROR'
      });
    }

    return res.status(401).json({
      message: 'Not authorized, token invalid',
      error: 'TOKEN_INVALID'
    });
  }
};

// role-based middleware helpers
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      message: 'Admin privileges required',
      error: 'NOT_ADMIN'
    });
  }
};

exports.superAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'superAdmin') {
    next();
  } else {
    res.status(403).json({
      message: 'Super Admin privileges required',
      error: 'NOT_SUPERADMIN'
    });
  }
};
