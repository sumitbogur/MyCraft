const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const Passport = require('../models/Passport');

/**
 * Computes a SHA-256 hash of the uploaded raw photo (or fallback string)
 * to detect duplicate/copied craft photos.
 */
function computePhotoHash(rawUrl) {
  if (rawUrl && rawUrl.startsWith('/uploads/')) {
    const fullPath = path.join(__dirname, '..', rawUrl);
    if (fs.existsSync(fullPath)) {
      const bytes = fs.readFileSync(fullPath);
      return crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    }
  }
  return crypto.createHash('sha256').update(rawUrl || String(Date.now())).digest('hex').slice(0, 16);
}

/**
 * Creates (or updates) a Digital Craft Passport for a product
 * and sets duplicateFlag = true if another passport shares the same photoHash.
 */
async function createPassportForProduct({ product, artisan }) {
  const photoHash = computePhotoHash(product.images?.raw);
  const contentHash = crypto
    .createHash('sha256')
    .update(`${product.title}-${product.story?.en || ''}`)
    .digest('hex')
    .slice(0, 16);

  const duplicate = await Passport.findOne({
    photoHash,
    productId: { $ne: product._id },
  });

  const stateCode = (artisan.state || 'IND').slice(0, 3).toUpperCase();
  const shortNum = String(Date.now()).slice(-4);
  const code = product.passportCode || `MC-${stateCode}-2026-${shortNum}`;

  const passport = await Passport.findOneAndUpdate(
    { productId: product._id },
    {
      code,
      productId: product._id,
      artisanId: artisan._id,
      photoHash,
      contentHash,
      editionNo: product.editionNo || '01 / 25',
      duplicateFlag: Boolean(duplicate),
    },
    { new: true, upsert: true }
  );

  return passport;
}

module.exports = { createPassportForProduct, computePhotoHash };
