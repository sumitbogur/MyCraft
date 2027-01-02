const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const {
  getArtisans,
  getArtisanById,
  completeProfile,
  getDashboard,
} = require('../controllers/artisanController');

const router = express.Router();

// Protected Artisan dashboard & profile routes (must come before /:id)
router.post('/complete-profile', auth, requireRole('artisan'), completeProfile);
router.get('/dashboard', auth, requireRole('artisan'), getDashboard);

// Public artisan routes
router.get('/', getArtisans);
router.get('/:id', getArtisanById);

module.exports = router;
