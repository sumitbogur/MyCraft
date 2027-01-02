const mongoose = require('mongoose');
const { ROLES, ROLE_LIST } = require('../constants/roles');

/**
 * User account for Customers, Artisans (email or mobile OTP), and Admins.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Artisan', trim: true },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    mobileNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    isMobileVerified: { type: Boolean, default: false },
    passwordHash: { type: String, default: '' },
    role: {
      type: String,
      enum: ROLE_LIST,
      default: ROLES.CUSTOMER,
    },
    language: { type: String, default: 'en' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
