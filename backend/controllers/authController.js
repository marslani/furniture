const { validationResult } = require('express-validator');
const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken
} = require('../utils/jwt');

// helper to send tokens via cookies
function sendTokens(res, user, refreshToken) {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  };

  // set httpOnly secure cookie for refresh token
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  // optionally send access token in cookie as well (short-lived)
  const accessToken = generateAccessToken(user);
  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000 // 15 minutes
  });
  return accessToken;
}

// POST /api/auth/login
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await user.matchPassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    // create refresh token and store hashed version
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = hashToken(refreshToken);
    await user.save();

    const accessToken = sendTokens(res, user, refreshToken);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      cartItems: user.cartItems || [],
      wishlistItems: user.wishlistItems || [],
      accessToken
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  try {
    const userId = req.user && req.user._id;
    if (userId) {
      await User.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
    }
    res.clearCookie('refreshToken');
    res.clearCookie('accessToken');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  // protect middleware ensures req.user
  res.json(req.user);
};

// POST /api/auth/refresh
exports.refresh = async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return res.status(401).json({ message: 'No refresh token provided' });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    if (!user || !user.refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // compare hashed token
    const hashed = hashToken(refreshToken);
    if (hashed !== user.refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // generate new tokens
    const newRefresh = generateRefreshToken(user);
    user.refreshToken = hashToken(newRefresh);
    await user.save();

    const accessToken = sendTokens(res, user, newRefresh);

    res.json({ accessToken });
  } catch (err) {
    console.error('Refresh error', err);
    res.status(401).json({ message: 'Could not refresh token', error: err.message });
  }
};
