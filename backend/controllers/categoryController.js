const { validationResult } = require('express-validator');
const Category = require('../models/Category');

// GET /api/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/categories (admin only)
exports.createCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const catData = { name: name.trim() };
    if (color && typeof color === 'string') {
      // color comes pre-validated by route middleware; just trim it
      catData.color = color.trim();
    }

    const category = await Category.create(catData);

    // emit socket event so clients can update filters
    const io = req.app.get('io');
    if (io) {
      io.emit('category-added', category);
    }

    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/categories/:id (admin only)
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    // emit event
    const io = req.app.get('io');
    if (io) {
      io.emit('category-deleted', { id: req.params.id });
    }

    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/colors - get distinct colors from categories
exports.getColors = async (req, res) => {
  try {
    const colors = await Category.distinct('color').sort();
    // filter out empty/null colors and return with display-friendly format
    const colorList = colors
      .filter(c => c && c.trim())
      .map(c => ({
        value: c,
        label: c.startsWith('#') ? c.toUpperCase() : c
      }));
    res.json(colorList);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
