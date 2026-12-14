const Product = require('../models/Product');
const PriceHistory = require('../models/PriceHistory');
const { suggestPrice: computeSuggestedPrice } = require('./aiService');

/**
 * Computes { avg, min, max, count } for LIVE products of the same craft,
 * excluding drafts and the current product (if provided). Rounded to whole rupees.
 */
async function getMarketStats({ craft = '', excludeProductId = null } = {}) {
  const cleanCraft = String(craft || '').trim();
  if (!cleanCraft) {
    return { avg: null, min: null, max: null, count: 0 };
  }

  const filter = {
    status: 'live',
    craft: new RegExp(`^${cleanCraft.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
  };
  if (excludeProductId) {
    filter._id = { $ne: excludeProductId };
  }

  const similar = await Product.find(filter).select('price.total');
  const totals = similar
    .map((p) => Number(p.price?.total))
    .filter((n) => Number.isFinite(n) && n > 0);

  if (totals.length === 0) {
    return { avg: null, min: null, max: null, count: 0 };
  }

  const sum = totals.reduce((acc, n) => acc + n, 0);
  return {
    avg: Math.round(sum / totals.length),
    min: Math.round(Math.min(...totals)),
    max: Math.round(Math.max(...totals)),
    count: totals.length,
  };
}

/**
 * Records a PriceHistory row when a product's price is first saved or changed.
 */
async function recordPriceHistory({ product, changedBy }) {
  if (!product?._id || !product.price?.total) return null;

  const latest = await PriceHistory.findOne({ productId: product._id })
    .sort({ createdAt: -1 })
    .select('total artisanShare');

  const total = Number(product.price.total) || 0;
  const artisanShare = Number(product.price.artisanShare) || 0;

  if (latest && latest.total === total && latest.artisanShare === artisanShare) {
    return null;
  }

  return PriceHistory.create({
    productId: product._id,
    craft: product.craft || 'Handmade Craft',
    total,
    artisanShare,
    changedBy,
  });
}

/**
 * Suggests a fair price range using aiService.suggestPrice (single source of truth)
 * and attaches live market stats { avg, min, max, count }.
 */
async function suggestPrice({
  materialCost = 200,
  labourHours = 4,
  weightKg = 0.5,
  craft = '',
  excludeProductId = null,
}) {
  const result = computeSuggestedPrice({ materialCost, labourHours, weightKg });
  const market = await getMarketStats({ craft, excludeProductId });

  return {
    ...result,
    marketAvg: market.count >= 3 ? market.avg : null,
    market,
  };
}

module.exports = { suggestPrice, getMarketStats, recordPriceHistory };
