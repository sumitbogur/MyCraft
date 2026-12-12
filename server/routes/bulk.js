const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const {
  estimateBulk,
  createInquiry,
  listInquiries,
  updateInquiry,
} = require('../controllers/bulkController');

const router = express.Router();

router.post('/estimate', estimateBulk);
router.post('/inquiry', createInquiry);
router.get('/', auth, requireRole('admin'), listInquiries);
router.put('/:id', auth, requireRole('admin'), updateInquiry);

module.exports = router;
