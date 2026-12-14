const crypto = require('crypto');
const mongoose = require('mongoose');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Passport = require('../models/Passport');
const aiService = require('../services/aiService');
const { suggestPrice, recordPriceHistory } = require('../services/pricingService');
const { createPassportForProduct, computePhotoHash } = require('../services/passportService');

// Simple in-memory rate limiter: max 10 AI calls per artisan per hour
const AI_RATE_LIMIT = 10;
const TRANSCRIBE_RATE_LIMIT = 15;
const AI_WINDOW_MS = 60 * 60 * 1000;
const aiUsageByUser = new Map();
const transcribeUsageByUser = new Map();

function checkRateLimit(store, limit, userId) {
  const key = String(userId);
  const now = Date.now();
  const timestamps = (store.get(key) || []).filter((ts) => now - ts < AI_WINDOW_MS);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const msLeft = Math.max(1000, AI_WINDOW_MS - (now - oldest));
    const minsLeft = Math.ceil(msLeft / 60000);
    store.set(key, timestamps);
    return { allowed: false, minsLeft, retryAfterSeconds: Math.ceil(msLeft / 1000) };
  }

  timestamps.push(now);
  store.set(key, timestamps);
  return { allowed: true };
}

function checkAiRateLimit(userId) {
  return checkRateLimit(aiUsageByUser, AI_RATE_LIMIT, userId);
}

function buildAiCacheHash({ rawUrl, craft, region, note, materials }) {
  const photoHash = computePhotoHash(rawUrl);
  const normMaterials = Array.isArray(materials) ? materials.join(',') : String(materials || '');
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        photoHash,
        craft: String(craft || '').trim().toLowerCase(),
        region: String(region || '').trim().toLowerCase(),
        note: String(note || '').trim(),
        materials: normMaterials.trim().toLowerCase(),
      })
    )
    .digest('hex');
}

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
 * POST /api/studio/transcribe
 * Transcribes an artisan's short voice clip (max 10 MB) in en/kn/hi/auto.
 * Keeps no audio file on disk and caches nothing.
 */
exports.transcribeVoice = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer?.length) {
      return res.status(400).json({ message: 'Audio file is required' });
    }

    const rateCheck = checkRateLimit(transcribeUsageByUser, TRANSCRIBE_RATE_LIMIT, req.user.id);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        message: `Voice transcription limit reached (${TRANSCRIBE_RATE_LIMIT} calls/hour). Please try again in ${rateCheck.minsLeft} minute(s).`,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
    }

    const language = req.body.language || 'auto';
    const result = await aiService.transcribeAudio({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      language,
    });

    if (result.source !== 'gemini' || !result.transcript) {
      return res.status(503).json({
        message: result.aiError || 'Voice to text is unavailable right now, please type your note',
        source: 'fallback',
        aiError: result.aiError || 'Transcription unavailable',
      });
    }

    res.json({
      transcript: result.transcript,
      language: result.language,
      source: result.source,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Voice to text is unavailable right now, please type your note',
      error: error.message,
    });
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

    const {
      note = product.story?.en || '',
      craft: craftInput = '',
      region: regionInput = '',
      village: villageInput = '',
      taluk: talukInput = '',
      district: districtInput = '',
      state: stateInput = '',
      pincode: pincodeInput = '',
      materials: materialsInput = '',
      materialCost = 200,
      labourHours = 4,
      hours,
      weightKg = 0.5,
    } = req.body;

    const effectiveState = (stateInput || regionInput || artisan.state || 'India').trim();
    const fullRegion = [villageInput, talukInput, districtInput, effectiveState]
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .join(', ');

    const cacheHash = buildAiCacheHash({
      rawUrl: product.images.raw,
      craft: craftInput,
      region: `${fullRegion}|${pincodeInput}`,
      note,
      materials: materialsInput,
    });

    if (product.aiCacheHash && product.aiCacheHash === cacheHash && product.story?.en) {
      const [priceSuggestion, existingPassport] = await Promise.all([
        suggestPrice({
          materialCost,
          labourHours: hours ?? labourHours,
          weightKg,
          craft: product.craft,
        }),
        Passport.findOne({ productId: product._id }),
      ]);
      return res.json({
        product,
        priceSuggestion,
        passport: existingPassport,
        detectedCraft: product.craft,
        confidence: 'medium',
        sources: product.aiSource,
        reusedCache: true,
        mockMode: aiService.isMockMode(),
      });
    }

    const rateCheck = checkAiRateLimit(req.user.id);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        message: `AI Studio limit reached (${AI_RATE_LIMIT} calls/hour). Please try again in ${rateCheck.minsLeft} minute(s).`,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
    }

    // 1. Clean photo (raw stays untouched)
    const aiImage = await aiService.cleanPhoto(product.images.raw);

    // 2. Extract structured details (with photo + note; never force artisan.craft if unstated)
    const details = await aiService.extractDetails({
      note,
      craftHint: craftInput.trim(),
      stateHint: effectiveState,
      rawUrl: product.images.raw,
    });

    const parsedMaterials = Array.isArray(materialsInput)
      ? materialsInput
      : typeof materialsInput === 'string' && materialsInput.trim()
      ? materialsInput.split(',').map((m) => m.trim()).filter(Boolean)
      : details.materials;

    const finalCraft = craftInput.trim() || details.detectedCraft || details.craft || 'Handmade Craft';
    const finalRegion = effectiveState || details.state || 'India';
    const copyRegion = fullRegion || finalRegion;

    // 3. Write trilingual listing copy (en / kn / hi) grounded in photo + note
    const copy = await aiService.generateListingCopy({
      craft: craftInput.trim() || details.detectedCraft || '',
      region: copyRegion,
      note,
      materials: parsedMaterials,
      rawUrl: product.images.raw,
    });

    const confidence = details.confidence || copy.confidence || 'medium';
    const detectedCraft =
      confidence === 'low' && !craftInput.trim()
        ? ''
        : craftInput.trim() || copy.detectedCraft || details.detectedCraft || '';

    // 4. Suggest fair price range
    const priceSuggestion = await suggestPrice({
      materialCost,
      labourHours: hours ?? labourHours,
      weightKg,
      craft: finalCraft,
      excludeProductId: product._id,
    });

    // Update product draft with AI suggestions (artisan still reviews & sets final price!)
    product.title = copy.title.en || details.title;
    product.titleI18n = copy.title;
    product.craft = finalCraft;
    product.category = details.category;
    product.occasion = details.occasion;
    product.state = finalRegion;
    product.location = {
      village: String(villageInput || '').trim(),
      taluk: String(talukInput || '').trim(),
      district: String(districtInput || '').trim(),
      state: finalRegion,
      pincode: String(pincodeInput || '').trim(),
    };
    product.materials = parsedMaterials;
    product.story = {
      en: copy.story.en,
      kn: copy.story.kn,
      hi: copy.story.hi,
      local: copy.story.kn,
    };
    product.careInstructions = copy.careInstructions;
    product.images.ai = aiImage;
    product.price = priceSuggestion.breakdown;
    product.aiSource = {
      copy: copy.source,
      price: priceSuggestion.source || 'fallback',
    };
    product.aiCacheHash = cacheHash;

    // 5. Create Digital Craft Passport
    const passport = await createPassportForProduct({ product, artisan });
    product.passportCode = passport.code;
    await product.save();
    await recordPriceHistory({ product, changedBy: 'ai_suggestion' });

    res.json({
      product,
      priceSuggestion,
      passport,
      detectedCraft,
      confidence,
      sources: product.aiSource,
      reusedCache: false,
      mockMode: aiService.isMockMode(),
    });
  } catch (error) {
    res.status(500).json({ message: 'AI processing failed', error: error.message });
  }
};

/**
 * POST /api/studio/:id/regenerate-story
 * Regenerates trilingual title, story, and care instructions using the artisan's confirmed craft.
 */
exports.regenerateStory = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    const product = await Product.findById(req.params.id);

    if (!product || !artisan || String(product.artisanId) !== String(artisan._id)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { craft = '', region = '', note = '', materials = '' } = req.body;
    const confirmedCraft = craft.trim();
    const effectiveRegion = region.trim() || product.state || artisan.state || 'India';
    const parsedMaterials = Array.isArray(materials)
      ? materials
      : typeof materials === 'string' && materials.trim()
      ? materials.split(',').map((m) => m.trim()).filter(Boolean)
      : product.materials;

    const cacheHash = buildAiCacheHash({
      rawUrl: product.images?.raw,
      craft: confirmedCraft,
      region: effectiveRegion,
      note,
      materials: parsedMaterials,
    });

    if (product.aiCacheHash && product.aiCacheHash === cacheHash && product.story?.en) {
      return res.json({
        product,
        sources: product.aiSource,
        reusedCache: true,
      });
    }

    const rateCheck = checkAiRateLimit(req.user.id);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        message: `AI Studio limit reached (${AI_RATE_LIMIT} calls/hour). Please try again in ${rateCheck.minsLeft} minute(s).`,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      });
    }

    const copy = await aiService.generateListingCopy({
      craft: confirmedCraft,
      region: effectiveRegion,
      note,
      materials: parsedMaterials,
      rawUrl: product.images?.raw,
    });

    if (confirmedCraft) product.craft = confirmedCraft;
    product.title = copy.title.en || product.title;
    product.titleI18n = copy.title;
    product.story = {
      en: copy.story.en,
      kn: copy.story.kn,
      hi: copy.story.hi,
      local: copy.story.kn,
    };
    product.careInstructions = copy.careInstructions;
    product.aiSource = {
      ...product.aiSource?.toObject?.(),
      copy: copy.source,
    };
    product.aiCacheHash = cacheHash;

    await product.save();
    res.json({ product, sources: product.aiSource, reusedCache: false });
  } catch (error) {
    res.status(500).json({ message: 'Failed to regenerate story', error: error.message });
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

    const {
      title,
      titleI18n,
      story,
      storyEn,
      storyHi,
      careInstructions,
      category,
      occasion,
      materials,
      priceOverrides,
      finalPrice,
    } = req.body;

    if (title) product.title = title;
    if (titleI18n) {
      product.titleI18n = { ...product.titleI18n?.toObject?.(), ...titleI18n };
      if (titleI18n.en) product.title = titleI18n.en;
    }
    if (category) product.category = category;
    if (occasion) product.occasion = occasion;
    if (Array.isArray(materials)) product.materials = materials;
    if (story) {
      product.story = { ...product.story?.toObject?.(), ...story };
    }
    if (storyEn !== undefined) product.story.en = storyEn;
    if (storyHi !== undefined) product.story.hi = storyHi;
    if (careInstructions) {
      product.careInstructions = { ...product.careInstructions?.toObject?.(), ...careInstructions };
    }

    if (priceOverrides && typeof priceOverrides === 'object') {
      product.price = aiService.applyPriceOverrides(product.price, priceOverrides);
    } else if (finalPrice && Number(finalPrice) > 0) {
      const total = Number(finalPrice);
      const material = product.price?.material || Math.round(total * 0.15);
      const packaging = product.price?.packaging || Math.round(total * 0.07);
      const platformFee = Math.round(total * 0.08);
      const artisanShare = Math.max(0, total - material - packaging - platformFee);
      product.price = { total, artisanShare, material, packaging, platformFee, suggested: false };
    }

    await product.save();
    if (priceOverrides || finalPrice) {
      await recordPriceHistory({ product, changedBy: 'artisan' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update draft', error: error.message });
  }
};

/**
 * DELETE /api/studio/:id
 * Authenticated artisan deletes their own product and its linked passport.
 */
exports.deleteProduct = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const artisan = await getMyArtisan(req.user.id);
    const product = await Product.findById(req.params.id);

    if (!product || !artisan || String(product.artisanId) !== String(artisan._id)) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Passport.deleteMany({ productId: product._id });
    await product.deleteOne();

    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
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
