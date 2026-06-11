const { validationResult } = require('express-validator');
const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken
} = require('../utils/jwt');

function sendTokens(res, user, refreshToken) {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  };

  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  const accessToken = generateAccessToken(user);
  res.cookie('accessToken', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000
  });

  return accessToken;
}

function safeUserPayload(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    cartItems: user.cartItems || [],
    wishlistItems: user.wishlistItems || []
  };
}

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ name, email, password, role: 'customer' });
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = hashToken(refreshToken);
    await user.save();

    const accessToken = sendTokens(res, user, refreshToken);

    res.status(201).json({
      ...safeUserPayload(user),
      accessToken
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// legacy login/profile/logout endpoints have been replaced by authController
// kept here for backwards-compatibility but should not be used in new code.

exports.login = async (req, res) => {
  res.status(410).json({ message: 'Use /api/auth/login instead' });
};

exports.getProfile = async (req, res) => {
  res.json(safeUserPayload(req.user));
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.name) user.name = req.body.name;
    if (req.body.email && req.body.email !== user.email) {
      const exists = await User.findOne({ email: req.body.email });
      if (exists) return res.status(400).json({ message: 'Email already in use' });
      user.email = req.body.email;
    }
    if (req.body.password) user.password = req.body.password;

    await user.save();
    res.json(safeUserPayload(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCart = async (req, res) => {
  res.json({ cartItems: req.user.cartItems || [] });
};

exports.updateCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.cartItems = Array.isArray(req.body.cartItems) ? req.body.cartItems : [];
    await user.save();
    res.json({ cartItems: user.cartItems });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWishlist = async (req, res) => {
  res.json({ wishlistItems: req.user.wishlistItems || [] });
};

exports.updateWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.wishlistItems = Array.isArray(req.body.wishlistItems) ? req.body.wishlistItems : [];
    await user.save();
    res.json({ wishlistItems: user.wishlistItems });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

function formatUserForAdmin(user) {
  const status = user.blocked ? 'Blocked' : 'Active';
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status,
    createdAt: user.createdAt
  };
}

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password -refreshToken');
    res.json(users.map(formatUserForAdmin));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.remove();
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.blocked = !user.blocked;
    await user.save();

    res.json(formatUserForAdmin(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
