const mongoose = require('mongoose');

/**
 * Digital Craft Passport for authenticity verification & duplicate detection.
 */
const passportSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    artisanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Artisan', required: true },
    photoHash: { type: String, required: true },
    photoPHash: { type: String, default: '' },
    contentHash: { type: String, required: true },
    editionNo: { type: String, default: '01 / 25' },
    duplicateFlag: { type: Boolean, default: false },
    matchedProductId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Passport', passportSchema);
