const mongoose = require('mongoose');
const Passport = require('../models/Passport');

/**
 * GET /api/verify/:code
 * Looks up a Digital Craft Passport by its unique code and returns
 * passport metadata, product details, and artisan provenance.
 */
exports.verifyPassport = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const code = (req.params.code || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ message: 'Passport code is required' });
    }

    const passport = await Passport.findOne({ code })
      .populate('productId')
      .populate('artisanId', 'displayName city state craft generations isGI avatar');

    if (!passport) {
      return res.status(404).json({ message: `No Digital Craft Passport found for "${code}"` });
    }

    res.json({
      passport: {
        code: passport.code,
        photoHash: passport.photoHash,
        contentHash: passport.contentHash,
        editionNo: passport.editionNo,
        duplicateFlag: passport.duplicateFlag,
        createdAt: passport.createdAt,
      },
      product: passport.productId,
      artisan: passport.artisanId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Verification failed', error: error.message });
  }
};
