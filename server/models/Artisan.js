const mongoose = require('mongoose');

/**
 * Artisan profile linked to a User account.
 */
const artisanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    displayName: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    district: { type: String, default: '', trim: true },
    village: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    craft: { type: String, default: '', trim: true },
    bio: { type: String, default: '' },
    lineage: { type: String, default: '' },
    avatar: { type: String, default: '/images/artisan-1.svg' },
    generations: { type: Number, default: 1 },
    dailyCapacity: { type: Number, default: 5 },
    isGI: { type: Boolean, default: false },
    approved: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    profileCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Artisan', artisanSchema);
