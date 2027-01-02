const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

/**
 * POST /api/orders
 * Creates a new order with mock payment (server calculates total from DB prices).
 */
exports.createOrder = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { items = [], address } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (!address?.fullName || !address?.phone || !address?.line1 || !address?.city || !address?.state || !address?.pincode) {
      return res.status(400).json({ message: 'Complete shipping address is required' });
    }

    const orderItems = [];
    const changedItems = [];
    const updatedPrices = {};
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      const qty = Math.max(1, Number(item.qty) || 1);
      const dbPrice = Number(product.price.total);
      updatedPrices[String(product._id)] = dbPrice;

      if (
        item.expectedPrice !== undefined &&
        Number(item.expectedPrice) !== dbPrice
      ) {
        changedItems.push({
          productId: String(product._id),
          title: product.title,
          oldPrice: Number(item.expectedPrice),
          newPrice: dbPrice,
        });
      }

      orderItems.push({ productId: product._id, qty, price: dbPrice });
      totalAmount += dbPrice * qty;
    }

    if (changedItems.length > 0) {
      return res.status(409).json({
        priceChanged: true,
        message: 'Price updated since you added items to your cart. Please review the new total before confirming.',
        changedItems,
        updatedPrices,
        newTotal: totalAmount,
      });
    }

    const order = await Order.create({
      customerId: req.user.id,
      items: orderItems,
      totalAmount,
      address,
      status: 'placed',
      paymentStatus: 'paid_mock',
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Order failed', error: error.message });
  }
};

/**
 * GET /api/orders/mine
 * Returns orders placed by the logged-in user.
 */
exports.getMyOrders = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const orders = await Order.find({ customerId: req.user.id })
      .populate('items.productId', 'title images passportCode craft')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load orders', error: error.message });
  }
};

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * PATCH /api/orders/:id/cancel
 * Allows the customer who placed the order to cancel it ONLY within 2 days (48 hours)
 * of placing the order (and before it is delivered or already cancelled).
 */
exports.cancelOrder = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (String(order.customerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only cancel your own orders' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'This order is already cancelled' });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({ message: 'Delivered orders cannot be cancelled' });
    }

    const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
    if (elapsedMs > TWO_DAYS_MS) {
      return res.status(400).json({
        message: 'Orders can only be cancelled within 2 days of placing the order',
      });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = String(req.body?.reason || '').trim().slice(0, 300);
    await order.save();

    const populated = await Order.findById(order._id).populate(
      'items.productId',
      'title images passportCode craft'
    );

    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: 'Could not cancel order', error: error.message });
  }
};
