const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { protect, admin } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');

// multer configuration for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

router.get('/', productController.getProducts);
// FIX: Added search route before :id route to avoid conflicts
router.get('/search', productController.searchProducts);
router.get('/:id', productController.getProductById);

router.post('/', protect, admin, [
  body('name').trim().notEmpty().escape(),
  body('price').isNumeric(),
  body('category').optional().trim().escape(),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer')
], validateInput, productController.createProduct);

router.put('/:id', protect, admin, productController.updateProduct);
router.delete('/:id', protect, admin, productController.deleteProduct);
// upload endpoint
router.post('/upload', protect, admin, upload.single('image'), productController.uploadImage);

module.exports = router;
