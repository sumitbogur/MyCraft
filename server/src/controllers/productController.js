const mongoose = require('mongoose');
const Product = require('../models/Product');

/**
 * GET /api/products
 * Supports query filters: search, state, category, occasion, isGI, maxPrice, artisanId
 */
exports.getProducts = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { search, state, category, occasion, isGI, maxPrice, artisanId } = req.query;
    const filter = { status: 'live' };

    if (state && state !== 'All') filter.state = state;
    if (category && category !== 'All') filter.category = category;
    if (occasion && occasion !== 'All') filter.occasion = occasion;
    if (isGI === 'true') filter.isGI = true;
    if (artisanId) filter.artisanId = artisanId;
    if (maxPrice) filter['price.total'] = { $lte: Number(maxPrice) };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { craft: regex }, { state: regex }];
    }

    const products = await Product.find(filter)
      .populate('artisanId', 'displayName city state craft generations avatar')
      .sort({ createdAt: -1 });

    // Ensure no duplicate listed products (by passportCode or normalized title)
    const seen = new Set();
    const uniqueProducts = products.filter((p) => {
      const key = (p.passportCode || p.title || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    res.json(uniqueProducts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
};

/**
 * GET /api/products/:id
 * Returns a single product with populated artisan details.
 */
exports.getProductById = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const product = await Product.findById(req.params.id).populate(
      'artisanId',
      'displayName city state craft generations bio lineage avatar isGI dailyCapacity'
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: 'Invalid product ID', error: error.message });
  }
};

/**
 * GET /api/products/:id/price-history
 * Public price history for a product (oldest -> newest, limit 50).
 */
exports.getPriceHistory = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const PriceHistory = require('../models/PriceHistory');
    const history = await PriceHistory.find({ productId: req.params.id })
      .sort({ createdAt: 1 })
      .limit(50)
      .select('total artisanShare changedBy createdAt');

    res.json(history);
  } catch (error) {
    res.status(400).json({ message: 'Failed to load price history', error: error.message });
  }
};

/**
 * POST /api/products/:id/reviews
 * Adds a 5-star rating and review statement to a product.
 */
exports.addProductReview = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const rating = Number(req.body.rating);
    const statement = (req.body.statement || '').trim();
    const author = (req.body.author || '').trim() || 'Craft Customer';

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
    }
    if (!statement) {
      return res.status(400).json({ message: 'Please write a review statement' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.reviews.unshift({
      author: author.slice(0, 80),
      rating: Math.round(rating),
      statement: statement.slice(0, 1000),
      createdAt: new Date(),
    });

    await product.save();
    res.status(201).json({ reviews: product.reviews });
  } catch (error) {
    res.status(400).json({ message: 'Failed to submit review', error: error.message });
  }
};
