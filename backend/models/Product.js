const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  oldPrice: { type: Number, default: null },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  material: { type: mongoose.Schema.Types.ObjectId, ref: 'Material', default: null },
  image: { type: String },
  stock: { type: Number, default: 0 } // number of items available
}, { timestamps: true });

// include name and description in a text index for search
// you may extend to category if required
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
