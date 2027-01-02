const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const PriceHistory = require('../src/models/PriceHistory');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Safe, idempotent seed script: creates one initial PriceHistory row per existing product.
 */
async function seedPriceHistory() {
  await mongoose.connect(process.env.MONGO_URI);
  const products = await Product.find().select('craft price');

  let created = 0;
  for (const prod of products) {
    const exists = await PriceHistory.exists({ productId: prod._id });
    if (exists) continue;

    await PriceHistory.create({
      productId: prod._id,
      craft: prod.craft || 'Handmade Craft',
      total: prod.price?.total || 0,
      artisanShare: prod.price?.artisanShare || 0,
      changedBy: prod.price?.suggested === false ? 'artisan' : 'ai_suggestion',
    });
    created += 1;
  }

  console.log(`Seeded initial PriceHistory for ${created} products (${products.length} total).`);
  await mongoose.disconnect();
}

seedPriceHistory().catch((err) => {
  console.error('seedPriceHistory failed:', err);
  process.exit(1);
});
