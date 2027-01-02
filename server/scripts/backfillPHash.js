const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Passport = require('../src/models/Passport');
require('../src/models/Product');
const { computePhotoPHash } = require('../src/services/passportService');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function backfill() {
  await mongoose.connect(process.env.MONGO_URI);
  const passports = await Passport.find().populate('productId', 'images');

  let updated = 0;
  for (const pp of passports) {
    const imgUrl = pp.productId?.images?.raw || pp.productId?.images?.ai;
    const pHash = await computePhotoPHash(imgUrl);
    if (pHash) {
      pp.photoPHash = pHash;
      await pp.save();
      updated += 1;
    }
  }

  console.log(`Backfilled photoPHash for ${updated}/${passports.length} passports.`);
  await mongoose.disconnect();
}

backfill().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});
