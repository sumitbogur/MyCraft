const mongoose = require('mongoose');
const { PRODUCT_STATUSES, PRODUCT_STATUS_LIST } = require('../constants/productStatus');

/**
 * Handmade craft product with multilingual story, raw vs AI photos,
 * transparent price breakdown, and approval workflow status.
 */
const productSchema = new mongoose.Schema(
  {
    artisanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', required: true },
    title: { type: String, required: true, trim: true },
    titleI18n: {
      en: { type: String, default: '' },
      kn: { type: String, default: '' },
      hi: { type: String, default: '' },
    },
    story: {
      en: { type: String, default: '' },
      kn: { type: String, default: '' },
      hi: { type: String, default: '' },
      local: { type: String, default: '' },
    },
    careInstructions: {
      en: { type: String, default: '' },
      kn: { type: String, default: '' },
      hi: { type: String, default: '' },
    },
    category: { type: String, required: true, trim: true },
    occasion: { type: String, default: 'Festive', trim: true },
    craft: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    location: {
      village: { type: String, default: '' },
      taluk: { type: String, default: '' },
      district: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
    },
    isGI: { type: Boolean, default: false },
    materials: [{ type: String }],
    images: {
      raw: { type: String, required: true },
      ai: { type: String, default: '' },
      workshop: { type: String, default: '' },
    },
    price: {
      total: { type: Number, required: true },
      artisanShare: { type: Number, default: 0 },
      material: { type: Number, default: 0 },
      packaging: { type: Number, default: 0 },
      platformFee: { type: Number, default: 0 },
      suggested: { type: Boolean, default: true },
    },
    aiSource: {
      copy: { type: String, default: 'fallback' },
      price: { type: String, default: 'fallback' },
    },
    aiCacheHash: { type: String, default: '' },
    status: {
      type: String,
      enum: PRODUCT_STATUS_LIST,
      default: PRODUCT_STATUSES.DRAFT,
    },
    passportCode: { type: String, default: '' },
    editionNo: { type: String, default: '01 / 25' },
    reviews: [
      {
        author: { type: String, required: true, trim: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        statement: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
