const express = require('express');
const { getProducts, getProductById, getPriceHistory } = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id/price-history', getPriceHistory);
router.get('/:id', getProductById);

module.exports = router;
