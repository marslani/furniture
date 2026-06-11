const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const router = express.Router();
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { protect, admin } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');

const receiptUploadDir = path.join(__dirname, '../uploads/payment-receipts');
if (!fs.existsSync(receiptUploadDir)) fs.mkdirSync(receiptUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, receiptUploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `receipt-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

router.post('/upload-receipt', protect, upload.single('receipt'), orderController.uploadReceipt);

router.post('/', protect, [
  body('orderItems').isArray({ min: 1 }),
  body('orderItems.*.product').notEmpty().isMongoId(),
  body('orderItems.*.qty').isInt({ min: 1 }),
  body('orderItems.*.price').isNumeric(),
  body('itemsPrice').isNumeric(),
  body('totalPrice').isNumeric(),
  body('paymentReceipt').optional().trim().isString(),
  body('paymentVerified').optional().isBoolean()
], validateInput, orderController.createOrder);

router.get('/', protect, orderController.getOrders);
router.get('/:id', protect, orderController.getOrderById);

// DELETE order (admin only)
// allow owners to delete their own order or admins to delete any order
router.delete('/:id', protect, orderController.deleteOrder);

// FIX: Added route to update order status with socket emit
router.put('/:id/status', protect, admin, orderController.updateOrderStatus);

module.exports = router;
