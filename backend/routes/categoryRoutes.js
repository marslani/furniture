const express = require('express');
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const { protect, admin } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');

const router = express.Router();

// public list
router.get('/', categoryController.getCategories);

// public colors
router.get('/colors', categoryController.getColors);

// admin only create/delete
router.post('/', protect, admin, [
  body('name').trim().notEmpty().withMessage('Name is required').escape(),
  body('color')
    .optional()
    .isString()
    .trim()
    .custom(value => {
      if (value === '') return true;
      // allow hex codes (#fff, #ffffff) or simple color names
      const hex = /^#([0-9A-F]{3}){1,2}$/i;
      const name = /^[a-zA-Z]+$/;
      if (!hex.test(value) && !name.test(value)) {
        throw new Error('Color must be a hex code or color name');
      }
      return true;
    }),
], validateInput, categoryController.createCategory);

router.delete('/:id', protect, admin, categoryController.deleteCategory);

module.exports = router;
