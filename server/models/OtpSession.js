const mongoose = require('mongoose');

/**
 * Stores hashed 6-digit OTP sessions with expiration, attempt limits, and cooldowns.
 */
const otpSessionSchema = new mongoose.Schema(
  {
    mobileNumber: { type: String, required: true, index: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    resendCount: { type: Number, default: 0 },
    lastSentAt: { type: Date, default: Date.now },
    used: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('OtpSession', otpSessionSchema);
