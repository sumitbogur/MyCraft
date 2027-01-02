const mongoose = require('mongoose');
const {
  ORDER_STATUSES,
  ORDER_STATUS_LIST,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LIST,
} = require('../constants/orderStatus');

/**
 * Customer order with line items and mock payment status.
 */
const orderSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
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
      enum: ORDER_STATUS_LIST,
      default: ORDER_STATUSES.PLACED,
    },
    cancelledAt: { type: Date },
    cancelReason: { type: String, default: '', trim: true },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUS_LIST,
      default: PAYMENT_STATUSES.PAID_MOCK,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
