const express = require('express');
const {
  getProducts,
  getProductById,
  getPriceHistory,
  addProductReview,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id/price-history', getPriceHistory);
router.post('/:id/reviews', addProductReview);
router.get('/:id', getProductById);

module.exports = router;
