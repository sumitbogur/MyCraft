const Product = require('../models/Product');
const { suggestPrice: computeSuggestedPrice } = require('./aiService');

/**
 * Delegates price calculation to aiService.suggestPrice (single source of truth)
 * and enriches with average live market price from MongoDB when available.
 */
async function suggestPrice({
  materialCost = 200,
  labourHours = 4,
  weightKg = 0.5,
  craft = '',
}) {
  const result = computeSuggestedPrice({ materialCost, labourHours, weightKg });

  let marketAvg = null;
  if (craft) {
    const similar = await Product.find({ craft, status: 'live' }).select('price.total');
    if (similar.length > 0) {
      const sum = similar.reduce((acc, p) => acc + (p.price?.total || 0), 0);
      marketAvg = Math.round(sum / similar.length);
    }
  }

  return {
    ...result,
    marketAvg,
  };
}

module.exports = { suggestPrice };
