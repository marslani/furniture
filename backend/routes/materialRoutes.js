const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const materialController = require('../controllers/materialController');
const { protect, admin } = require('../utils/authMiddleware');
const validateInput = require('../utils/validateInput');

router.get('/', materialController.getMaterials);
router.get('/:id', materialController.getMaterialById);

router.post('/', protect, admin, [
  body('name').trim().notEmpty().escape(),
  body('category').optional().isMongoId(),
  body('description').optional().trim()
], validateInput, materialController.createMaterial);

router.put('/:id', protect, admin, materialController.updateMaterial);
router.delete('/:id', protect, admin, materialController.deleteMaterial);

module.exports = router;
