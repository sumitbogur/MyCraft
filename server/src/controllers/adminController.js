const mongoose = require('mongoose');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Passport = require('../models/Passport');
const PriceHistory = require('../models/PriceHistory');
const aiService = require('../services/aiService');
const { recordPriceHistory } = require('../services/pricingService');

/**
 * GET /api/admin/pending
 * Returns unapproved artisans and pending products awaiting admin review.
 */
exports.getPending = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const [artisans, products] = await Promise.all([
      Artisan.find({ approved: false }).sort({ createdAt: -1 }),
      Product.find({ status: 'pending' })
        .populate('artisanId', 'displayName city state craft')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ artisans, products });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load pending items', error: error.message });
  }
};

/**
 * PUT /api/admin/approve/:id
 * Approves or rejects a pending product or artisan.
 * Body: { type: 'product' | 'artisan', action: 'approve' | 'reject' }
 */
exports.approveItem = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { id } = req.params;
    const type = req.body.type || 'product';
    const action = req.body.action || 'approve';

    if (type === 'artisan') {
      const approvalStatus = action === 'approve' ? 'approved' : 'rejected';
      const artisan = await Artisan.findByIdAndUpdate(
        id,
        { approved: action === 'approve', approvalStatus },
        { new: true }
      );
      if (!artisan) return res.status(404).json({ message: 'Artisan not found' });
      return res.json({ message: `Artisan ${approvalStatus}`, artisan });
    }

    const newStatus = action === 'reject' ? 'rejected' : 'live';
    const product = await Product.findByIdAndUpdate(
      id,
      { status: newStatus },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });

    res.json({ message: `Product ${newStatus}`, product });
  } catch (error) {
    res.status(500).json({ message: 'Approval action failed', error: error.message });
  }
};

/**
 * GET /api/admin/flags
 * Returns passports flagged for duplicate or near-identical raw photos.
 */
exports.getDuplicateFlags = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const flags = await Passport.find({ duplicateFlag: true })
      .populate('productId', 'title status images price')
      .populate('matchedProductId', 'title status images')
      .populate('artisanId', 'displayName state')
      .sort({ createdAt: -1 });

    res.json(flags);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load duplicate flags', error: error.message });
  }
};

/**
 * GET /api/admin/products
 * Lists all products across all statuses for admin management.
 */
exports.getAllProducts = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const products = await Product.find()
      .populate('artisanId', 'displayName state craft')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load products', error: error.message });
  }
};

/**
 * DELETE /api/admin/products/:id
 * Authenticated admin deletes any product and its linked passport.
 */
exports.deleteProduct = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Passport.deleteMany({ productId: product._id });
    await product.deleteOne();

    res.json({ message: 'Product deleted by admin', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
};

/**
 * PUT /api/admin/products/:id/price
 * Admin updates product price via applyPriceOverrides and logs PriceHistory.
 */
exports.updateProductPrice = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.price = aiService.applyPriceOverrides(product.price, req.body);
    await product.save();
    await recordPriceHistory({ product, changedBy: 'admin' });

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product price', error: error.message });
  }
};

/**
 * GET /api/admin/price-history
 * Returns recent price changes across products for Admin review.
 */
exports.getRecentPriceHistory = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const rows = await PriceHistory.find()
      .populate('productId', 'title price.total')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    // Attach previous price for each product where available
    const formatted = await Promise.all(
      rows.map(async (row) => {
        const prev = await PriceHistory.findOne({
          productId: row.productId?._id || row.productId,
          createdAt: { $lt: row.createdAt },
        })
          .sort({ createdAt: -1 })
          .select('total')
          .lean();

        return {
          _id: row._id,
          productTitle: row.productId?.title || row.craft || 'Craft',
          oldPrice: prev ? prev.total : null,
          newPrice: row.total,
          changedBy: row.changedBy,
          createdAt: row.createdAt,
        };
      })
    );

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load price history', error: error.message });
  }
};
