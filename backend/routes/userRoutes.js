const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect, admin } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');


router.post('/register', [
  body('name').trim().isLength({ min: 2 }).escape(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], validateInput, userController.register);

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], validateInput, userController.login);

router.get('/', protect, admin, userController.getAllUsers);
router.delete('/:id', protect, admin, userController.deleteUser);
router.put('/:id/block', protect, admin, userController.blockUser);

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, userController.updateProfile);

router.get('/cart', protect, userController.getCart);
router.put('/cart', protect, [body('cartItems').isArray()], validateInput, userController.updateCart);

router.get('/wishlist', protect, userController.getWishlist);
router.put('/wishlist', protect, [body('wishlistItems').isArray()], validateInput, userController.updateWishlist);

module.exports = router;
