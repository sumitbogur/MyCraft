const express = require('express');
const auth = require('../middleware/auth');
const {
  getProducts,
  getProductById,
  getPriceHistory,
  addProductReview,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id/price-history', getPriceHistory);
router.post('/:id/reviews', auth, addProductReview);
router.get('/:id', getProductById);

module.exports = router;
