const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  // support regular customers plus admin/superAdmin roles
  role: { type: String, enum: ['customer', 'admin', 'superAdmin'], default: 'customer' },
  blocked: { type: Boolean, default: false },
  cartItems: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 },
      price: { type: Number },
      name: { type: String },
      image: { type: String },
      stock: { type: Number, default: 0 }
    }
  ],
  wishlistItems: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: { type: String },
      price: { type: Number },
      image: { type: String },
      stock: { type: Number, default: 0 },
      addedAt: { type: Date, default: Date.now }
    }
  ],
  // store hashed refresh token for session management
  refreshToken: { type: String }
}, { timestamps: true });

// convenience virtual for legacy code that still checks `user.isAdmin`
userSchema.virtual('isAdmin').get(function() {
  return this.role === 'admin' || this.role === 'superAdmin';
});

// ensure virtuals are serialized
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
