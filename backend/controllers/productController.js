const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Product = require('../models/Product');

exports.createProduct = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    // Defensive sanitization: remove empty or invalid ObjectId fields
    if (req.body.material === '' || req.body.material == null || !mongoose.Types.ObjectId.isValid(req.body.material)) {
      delete req.body.material
    }
    if (req.body.category === '' || req.body.category == null || !mongoose.Types.ObjectId.isValid(req.body.category)) {
      delete req.body.category
    }

    const product = await Product.create(req.body);

    // emit websocket event so clients can refresh without full reload
    const io = req.app.get('io');
    if (io) {
      io.emit('product-added', product);
    }

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;
    const query = {};
    if (category) query.category = category;
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: { $regex: regex } }, { description: { $regex: regex } }];
    }

    const skip = (page - 1) * limit;
    const products = await Product.find(query)
      .populate('category', 'name color') // Populate category with name and color
      .populate('material', 'name') // Populate material with name
      .sort({ createdAt: -1 }) // newest first so frontend shows recent additions
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Product.countDocuments(query);
    res.json({ products, total, page: parseInt(page), pages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name color')
      .populate('material', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    // Defensive sanitization: remove empty or invalid ObjectId fields before update
    if (req.body.material === '' || req.body.material == null || !mongoose.Types.ObjectId.isValid(req.body.material)) {
      delete req.body.material
    }
    if (req.body.category === '' || req.body.category == null || !mongoose.Types.ObjectId.isValid(req.body.category)) {
      delete req.body.category
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('category', 'name color')
      .populate('material', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // emit deletion event
    const io = req.app.get('io');
    if (io) {
      io.emit('product-deleted', { id: req.params.id });
    }

    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// image upload handler (multer middleware should supply req.file)
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }
    // in production you'd upload to cloud (e.g., Cloudinary) and return URL
    // for now return path to saved file
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Added search endpoint with regex pattern matching and pagination
exports.searchProducts = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Create regex pattern for case-insensitive search
    const searchPattern = new RegExp(q, 'i');

    // Search in name and description fields
    const skip = (page - 1) * limit;
    
    const products = await Product.find({
      $or: [
        { name: { $regex: searchPattern } },
        { description: { $regex: searchPattern } }
      ]
    })
      .populate('category', 'name color') // Populate category with name and color
      .populate('material', 'name') // Populate material with name
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await Product.countDocuments({
      $or: [
        { name: { $regex: searchPattern } },
        { description: { $regex: searchPattern } }
      ]
    });

    res.json({
      products,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      message: `Found ${total} products`
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ message: err.message });
  }
};
