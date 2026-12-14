const express = require('express');
const mongoose = require('mongoose');
const { getMarketStats } = require('../services/pricingService');

const router = express.Router();

/**
 * GET /api/pricing/market?craft=...&excludeId=...
 * Returns { avg, min, max, count } for live products of the same craft.
 */
router.get('/market', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { craft = '', excludeId = null } = req.query;
    const stats = await getMarketStats({ craft, excludeProductId: excludeId || null });
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load market pricing', error: error.message });
  }
});

module.exports = router;
