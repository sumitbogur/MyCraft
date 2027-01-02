const mongoose = require('mongoose');

/**
 * Tracks every price suggestion and artisan/admin price update for a product.
 */
const priceHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    craft: { type: String, default: '', trim: true },
    total: { type: Number, required: true },
    artisanShare: { type: Number, default: 0 },
    changedBy: {
      type: String,
      enum: ['ai_suggestion', 'artisan', 'admin'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('PriceHistory', priceHistorySchema);
