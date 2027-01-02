const mongoose = require('mongoose');
const User = require('../models/User');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Order = require('../models/Order');
const BulkInquiry = require('../models/BulkInquiry');
const Passport = require('../models/Passport');

/**
 * GET /api/artisans
 * Returns all approved artisans.
 */
exports.getArtisans = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisans = await Artisan.find({ approved: true }).sort({ createdAt: 1 });
    res.json(artisans);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch artisans', error: error.message });
  }
};

/**
 * POST /api/artisans/complete-profile
 * First-time artisan registration: saves profile details with pending approval.
 */
exports.completeProfile = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { fullName, displayName, state, district, village, craft, bio } = req.body;

    if (!fullName || !displayName || !state || !craft) {
      return res.status(400).json({
        message: 'Full name, artisan/business name, state, and craft specialization are required.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name: fullName.trim() },
      { new: true }
    ).select('-passwordHash');

    let artisan = await Artisan.findOne({ userId: req.user.id });
    if (!artisan) {
      artisan = new Artisan({ userId: req.user.id });
    }

    artisan.displayName = displayName.trim();
    artisan.state = state.trim();
    artisan.district = (district || '').trim();
    artisan.village = (village || '').trim();
    artisan.city = (village || district || '').trim();
    artisan.craft = craft.trim();
    artisan.bio = (bio || '').trim();
    artisan.profileCompleted = true;

    // Keep existing approval if already approved; otherwise set pending
    if (!artisan.approved) {
      artisan.approved = false;
      artisan.approvalStatus = 'pending';
    }

    await artisan.save();

    res.json({
      user,
      artisan,
      message:
        'Your artisan profile has been submitted. Our team will review your details before approving your products for publication.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save artisan profile', error: error.message });
  }
};

/**
 * GET /api/artisans/dashboard
 * Returns real artisan stats, products, orders, bulk inquiries, and passports.
 */
exports.getDashboard = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    const artisan = await Artisan.findOne({ userId: req.user.id });

    if (!artisan) {
      return res.status(404).json({ message: 'Artisan profile not found' });
    }

    const products = await Product.find({ artisanId: artisan._id }).sort({ createdAt: -1 });
    const productIds = products.map((p) => p._id);

    const [orders, bulkInquiries, passports] = await Promise.all([
      Order.find({ 'items.productId': { $in: productIds } })
        .populate('customerId', 'name')
        .populate('items.productId', 'title price images craft passportCode')
        .sort({ createdAt: -1 }),
      BulkInquiry.find({ artisanId: artisan._id })
        .populate('productId', 'title')
        .sort({ createdAt: -1 }),
      Passport.find({ artisanId: artisan._id })
        .populate('productId', 'title status')
        .sort({ createdAt: -1 }),
    ]);

    const stats = {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.status === 'live').length,
      pendingApproval: products.filter((p) => p.status === 'pending').length,
      totalOrders: orders.length,
    };

    res.json({
      user,
      artisan,
      stats,
      products,
      recentOrders: orders.slice(0, 5),
      bulkInquiries,
      passports,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard', error: error.message });
  }
};

/**
 * GET /api/artisans/:id
 * Returns one artisan and all their live products.
 */
exports.getArtisanById = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await Artisan.findById(req.params.id);
    if (!artisan) {
      return res.status(404).json({ message: 'Artisan not found' });
    }

    const products = await Product.find({
      artisanId: artisan._id,
      status: 'live',
    }).sort({ createdAt: -1 });

    res.json({ artisan, products });
  } catch (error) {
    res.status(400).json({ message: 'Invalid artisan ID', error: error.message });
  }
};
