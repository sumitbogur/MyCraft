const mongoose = require('mongoose');

/**
 * Buyer order with line items and mock payment status.
 */
const orderSchema = new mongoose.Schema(
  {
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        qty: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true },
      },
    ],
    totalAmount: { type: Number, required: true },
    address: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ['placed', 'packed', 'shipped', 'delivered'],
      default: 'placed',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid_mock'],
      default: 'paid_mock',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
