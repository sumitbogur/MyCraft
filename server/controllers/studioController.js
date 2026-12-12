const mongoose = require('mongoose');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const aiService = require('../services/aiService');
const { suggestPrice } = require('../services/pricingService');
const { createPassportForProduct } = require('../services/passportService');

/**
 * Helper to look up the logged-in user's Artisan profile.
 */
async function getMyArtisan(userId) {
  return Artisan.findOne({ userId });
}

/**
 * GET /api/studio/mine
 * Lists all products (draft, pending, live, rejected) belonging to the artisan.
 */
exports.getMyProducts = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    if (!artisan) {
      return res.status(404).json({ message: 'Artisan profile not found' });
    }

    const products = await Product.find({ artisanId: artisan._id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your crafts', error: error.message });
  }
};

/**
 * POST /api/studio/upload
 * Saves the raw photo (never overwritten) and creates a draft product.
 */
exports.uploadCraft = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    if (!artisan) {
      return res.status(404).json({ message: 'Artisan profile not found' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a craft photo' });
    }

    const rawUrl = `/uploads/${req.file.filename}`;
    const { note = '', materialCost = 200, labourHours = 4 } = req.body;

    const draft = await Product.create({
      artisanId: artisan._id,
      title: note.trim() ? note.trim().slice(0, 60) : `${artisan.craft} Draft`,
      story: { en: note.trim(), hi: '' },
      category: 'Home Decor',
      occasion: 'Festive',
      craft: artisan.craft,
      state: artisan.state,
      isGI: artisan.isGI,
      materials: [],
      images: { raw: rawUrl, ai: rawUrl, workshop: rawUrl },
      price: {
        total: Number(materialCost) + Number(labourHours) * 180 + 150,
        artisanShare: Number(labourHours) * 180,
        material: Number(materialCost),
        packaging: 100,
        platformFee: 50,
      },
      status: 'draft',
    });

    res.status(201).json(draft);
  } catch (error) {
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
};

/**
 * POST /api/studio/:id/process
 * Runs the 5-step AI Studio pipeline on a draft product.
 */
exports.processCraft = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    const product = await Product.findById(req.params.id);

    if (!product || !artisan || String(product.artisanId) !== String(artisan._id)) {
      return res.status(404).json({ message: 'Draft product not found' });
    }

    const { note = product.story?.en || '', materialCost = 200, labourHours = 4 } = req.body;

    // 1. Clean photo (raw stays untouched)
    const aiImage = await aiService.cleanPhoto(product.images.raw);

    // 2. Extract structured details (with photo + note)
    const details = await aiService.extractDetails({
      note,
      craftHint: artisan.craft,
      stateHint: artisan.state,
      rawUrl: product.images.raw,
    });

    // 3. Write multilingual stories
    const story = await aiService.generateStories({
      title: details.title,
      craft: details.craft,
      materials: details.materials,
      note,
    });

    // 4. Suggest fair price range
    const priceSuggestion = await suggestPrice({
      materialCost,
      labourHours,
      craft: details.craft,
    });

    // Update product draft with AI suggestions (artisan still reviews & sets final price!)
    product.title = details.title;
    product.craft = details.craft;
    product.category = details.category;
    product.occasion = details.occasion;
    product.state = details.state;
    product.materials = details.materials;
    product.story = story;
    product.images.ai = aiImage;
    product.price = priceSuggestion.breakdown;

    // 5. Create Digital Craft Passport
    const passport = await createPassportForProduct({ product, artisan });
    product.passportCode = passport.code;
    await product.save();

    res.json({
      product,
      priceSuggestion,
      passport,
      mockMode: aiService.isMockMode(),
    });
  } catch (error) {
    res.status(500).json({ message: 'AI processing failed', error: error.message });
  }
};

/**
 * PUT /api/studio/:id
 * Artisan edits the AI-generated draft and sets their final price.
 */
exports.updateDraft = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    const product = await Product.findById(req.params.id);

    if (!product || !artisan || String(product.artisanId) !== String(artisan._id)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { title, storyEn, storyHi, category, occasion, materials, finalPrice } = req.body;

    if (title) product.title = title;
    if (category) product.category = category;
    if (occasion) product.occasion = occasion;
    if (Array.isArray(materials)) product.materials = materials;
    if (storyEn !== undefined) product.story.en = storyEn;
    if (storyHi !== undefined) product.story.hi = storyHi;

    if (finalPrice && Number(finalPrice) > 0) {
      const total = Number(finalPrice);
      const material = product.price?.material || Math.round(total * 0.15);
      const packaging = product.price?.packaging || Math.round(total * 0.07);
      const platformFee = Math.round(total * 0.08);
      const artisanShare = Math.max(0, total - material - packaging - platformFee);
      product.price = { total, artisanShare, material, packaging, platformFee };
    }

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update draft', error: error.message });
  }
};

/**
 * POST /api/studio/:id/submit
 * Moves status from draft -> pending (awaiting admin approval; AI never publishes).
 */
exports.submitForApproval = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    const product = await Product.findById(req.params.id);

    if (!product || !artisan || String(product.artisanId) !== String(artisan._id)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!artisan.approved) {
      return res.status(403).json({
        message:
          'Your artisan profile is pending admin approval. You can save drafts now, and submit for publication once approved.',
      });
    }

    product.status = 'pending';
    await product.save();

    res.json({ message: 'Submitted for admin approval', product });
  } catch (error) {
    res.status(500).json({ message: 'Submit failed', error: error.message });
  }
};
