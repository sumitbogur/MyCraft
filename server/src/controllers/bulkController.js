const mongoose = require('mongoose');
const Product = require('../models/Product');
const Artisan = require('../models/Artisan');
const BulkInquiry = require('../models/BulkInquiry');

const PACKING_DAYS = 2;

/**
 * Helper: calculate lead time & bulk estimate using:
 *   days = ceil(quantity / dailyCapacity) + packingDays
 */
function calculateEstimate(product, artisan, quantity, sampleRequested) {
  const qty = Math.max(1, Number(quantity) || 1);
  const dailyCapacity = artisan?.dailyCapacity || 5;
  const estimatedDays = Math.ceil(qty / dailyCapacity) + PACKING_DAYS;

  const unitPrice = product.price?.total || 1000;
  // Small tiered bulk discount (10% for 25+, 15% for 100+)
  const discount = qty >= 100 ? 0.15 : qty >= 25 ? 0.1 : 0;
  const estimatedUnitPrice = Math.round(unitPrice * (1 - discount));
  const sampleFee = sampleRequested ? unitPrice : 0;
  const estimatedTotal = estimatedUnitPrice * qty + sampleFee;

  return {
    quantity: qty,
    dailyCapacity,
    packingDays: PACKING_DAYS,
    estimatedDays,
    unitPrice,
    estimatedUnitPrice,
    discountPercent: Math.round(discount * 100),
    sampleFee,
    estimatedTotal,
  };
}

/**
 * POST /api/bulk/estimate
 * Returns lead-time and price estimate for a bulk order.
 */
exports.estimateBulk = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { productId, quantity, sampleRequested } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const artisan = await Artisan.findById(product.artisanId);
    const estimate = calculateEstimate(product, artisan, quantity, sampleRequested);
    res.json(estimate);
  } catch (error) {
    res.status(500).json({ message: 'Estimate failed', error: error.message });
  }
};

/**
 * POST /api/bulk/inquiry
 * Saves a corporate/bulk inquiry for admin review.
 */
exports.createInquiry = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { company, email, productId, quantity, targetDate, sampleRequested } = req.body;
    if (!company || !email || !productId || !quantity) {
      return res.status(400).json({ message: 'Company, email, product, and quantity are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const artisan = await Artisan.findById(product.artisanId);
    const estimate = calculateEstimate(product, artisan, quantity, sampleRequested);

    const inquiry = await BulkInquiry.create({
      company,
      email,
      productId: product._id,
      artisanId: product.artisanId,
      quantity: estimate.quantity,
      targetDate: targetDate || '',
      sampleRequested: Boolean(sampleRequested),
      estimatedDays: estimate.estimatedDays,
      quote: estimate.estimatedTotal,
      status: 'new',
    });

    res.status(201).json({ inquiry, estimate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit inquiry', error: error.message });
  }
};

/**
 * GET /api/bulk
 * Admin only: lists all bulk inquiries.
 */
exports.listInquiries = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const inquiries = await BulkInquiry.find()
      .populate('productId', 'title craft')
      .populate('artisanId', 'displayName state')
      .sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load bulk inquiries', error: error.message });
  }
};

/**
 * PUT /api/bulk/:id
 * Admin only: update quote amount or status.
 */
exports.updateInquiry = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { quote, status } = req.body;
    const inquiry = await BulkInquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    if (quote !== undefined) inquiry.quote = Number(quote);
    if (status) inquiry.status = status;
    await inquiry.save();

    res.json(inquiry);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update inquiry', error: error.message });
  }
};
