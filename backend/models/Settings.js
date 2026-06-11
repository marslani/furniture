const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  storeName: { type: String, required: true, default: '' },
  contactEmail: { type: String, required: true, default: '' },
  phone: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  taxPercent: { type: Number, default: 0 },
  shippingRates: { type: Number, default: 0 },
  securitySettings: { type: mongoose.Mixed, default: {} }
}, { timestamps: true });

// ensure there is only one document
settingSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

const Settings = mongoose.model('Settings', settingSchema);
module.exports = Settings;
