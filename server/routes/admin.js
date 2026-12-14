const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const {
  getPending,
  approveItem,
  getDuplicateFlags,
  getAllProducts,
  deleteProduct,
  updateProductPrice,
  getRecentPriceHistory,
} = require('../controllers/adminController');

const router = express.Router();

// All Admin endpoints require an authenticated Admin
router.use(auth, requireRole('admin'));

router.get('/pending', getPending);
router.put('/approve/:id', approveItem);
router.get('/flags', getDuplicateFlags);
router.get('/products', getAllProducts);
router.put('/products/:id/price', updateProductPrice);
router.delete('/products/:id', deleteProduct);
router.get('/price-history', getRecentPriceHistory);

module.exports = router;
