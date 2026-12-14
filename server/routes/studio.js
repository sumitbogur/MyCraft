const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const upload = require('../middleware/upload');
const {
  getMyProducts,
  uploadCraft,
  processCraft,
  regenerateStory,
  updateDraft,
  deleteProduct,
  submitForApproval,
} = require('../controllers/studioController');

const router = express.Router();

// All Studio endpoints require an authenticated Artisan
router.use(auth, requireRole('artisan'));

router.get('/mine', getMyProducts);
router.post('/upload', upload.single('photo'), uploadCraft);
router.post('/:id/process', processCraft);
router.post('/:id/regenerate-story', regenerateStory);
router.put('/:id', updateDraft);
router.delete('/:id', deleteProduct);
router.post('/:id/submit', submitForApproval);

module.exports = router;
