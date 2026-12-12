const Product = require('../models/Product');

/**
 * Suggests a fair price range using:
 *   materials + (labourHours * hourlyRate) + packaging + platformOverhead
 * and compares with similar live products in MongoDB.
 */
async function suggestPrice({
  materialCost = 200,
  labourHours = 4,
  hourlyRate = 180,
  packaging = 100,
  craft = '',
}) {
  const mat = Number(materialCost) || 200;
  const hours = Number(labourHours) || 4;
  const pack = Number(packaging) || 100;

  const artisanShare = Math.round(hours * hourlyRate);
  const subtotal = mat + artisanShare + pack;
  const platformFee = Math.round(subtotal * 0.08);
  const recommendedTotal = subtotal + platformFee;

  // Check average price of similar craft in DB if available
  let marketAvg = null;
  if (craft) {
    const similar = await Product.find({ craft, status: 'live' }).select('price.total');
    if (similar.length > 0) {
      const sum = similar.reduce((acc, p) => acc + (p.price?.total || 0), 0);
      marketAvg = Math.round(sum / similar.length);
    }
  }

  return {
    suggestedMin: Math.round(recommendedTotal * 0.9),
    suggestedMax: Math.round(recommendedTotal * 1.15),
    recommendedTotal,
    marketAvg,
    breakdown: {
      total: recommendedTotal,
      artisanShare,
      material: mat,
      packaging: pack,
      platformFee,
    },
  };
}

module.exports = { suggestPrice };
