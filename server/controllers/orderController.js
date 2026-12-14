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
      buyerId: req.user.id,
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
    const orders = await Order.find({ buyerId: req.user.id })
      .populate('items.productId', 'title images passportCode craft')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load orders', error: error.message });
  }
};
