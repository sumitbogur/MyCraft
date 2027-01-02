const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const Passport = require('../models/Passport');

/** Resolve local image URL (/uploads/... or /images/...) to disk path. */
function resolveImagePath(imgUrl) {
  if (!imgUrl) return null;
  if (imgUrl.startsWith('/uploads/')) {
    const p = path.join(__dirname, '..', '..', imgUrl);
    return fs.existsSync(p) ? p : null;
  }
  if (imgUrl.startsWith('/images/')) {
    const p = path.join(__dirname, '..', '..', '..', 'client', 'public', imgUrl);
    return fs.existsSync(p) ? p : null;
  }
  return null;
}

/**
 * Computes a SHA-256 hash of the uploaded raw photo (or fallback string).
 */
function computePhotoHash(rawUrl) {
  const fullPath = resolveImagePath(rawUrl);
  if (fullPath) {
    const bytes = fs.readFileSync(fullPath);
    return crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  }
  return crypto.createHash('sha256').update(rawUrl || String(Date.now())).digest('hex').slice(0, 16);
}

/**
 * Computes a 64-bit dHash (9x8 greyscale via sharp) returned as a 16-char hex string.
 */
async function computePhotoPHash(imgUrl) {
  const fullPath = resolveImagePath(imgUrl);
  if (!fullPath) return '';

  try {
    const buf = await sharp(fullPath)
      .rotate()
      .resize(9, 8, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer();

    let bits = '';
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const left = buf[y * 9 + x];
        const right = buf[y * 9 + x + 1];
        bits += left > right ? '1' : '0';
      }
    }

    let hex = '';
    for (let i = 0; i < 64; i += 4) {
      hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
    }
    return hex;
  } catch (err) {
    console.warn('dHash computation failed:', err.message);
    return '';
  }
}

/** Computes Hamming distance between two 16-char hex dHashes. */
function hammingDistance(hexA, hexB) {
  if (!hexA || !hexB || hexA.length !== 16 || hexB.length !== 16) return Infinity;
  let dist = 0;
  for (let i = 0; i < 16; i++) {
    let xor = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    while (xor) {
      dist += xor & 1;
      xor >>= 1;
    }
  }
  return dist;
}

/**
 * Creates (or updates) a Digital Craft Passport for a product
 * and sets duplicateFlag = true if another passport matches by SHA-256 or dHash (<= 10).
 * Only flags for admin review; never blocks.
 */
async function createPassportForProduct({ product, artisan }) {
  const imgUrl = product.images?.raw || product.images?.ai;
  const photoHash = computePhotoHash(imgUrl);
  const photoPHash = await computePhotoPHash(imgUrl);
  const contentHash = crypto
    .createHash('sha256')
    .update(`${product.title}-${product.story?.en || ''}`)
    .digest('hex')
    .slice(0, 16);

  const others = await Passport.find({ productId: { $ne: product._id } }).select(
    'productId photoHash photoPHash'
  );

  let matched = others.find((p) => p.photoHash === photoHash);
  if (!matched && photoPHash) {
    matched = others.find(
      (p) => p.photoPHash && hammingDistance(photoPHash, p.photoPHash) <= 10
    );
  }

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
      photoPHash,
      contentHash,
      editionNo: product.editionNo || '01 / 25',
      duplicateFlag: Boolean(matched),
      matchedProductId: matched ? matched.productId : null,
    },
    { new: true, upsert: true }
  );

  return passport;
}

module.exports = {
  createPassportForProduct,
  computePhotoHash,
  computePhotoPHash,
  hammingDistance,
};
