const mongoose = require('mongoose');

/**
 * Corporate / bulk order inquiry with lead-time estimate and admin quote.
 */
const bulkInquirySchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    artisanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', required: true },
    quantity: { type: Number, required: true, min: 1 },
    targetDate: { type: String, default: '' },
    sampleRequested: { type: Boolean, default: false },
    estimatedDays: { type: Number, default: 7 },
    quote: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['new', 'quoted', 'accepted', 'in_production', 'shipped'],
      default: 'new',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BulkInquiry', bulkInquirySchema);
