const express = require('express');
const auth = require('../middleware/auth');
const { createOrder, getMyOrders } = require('../controllers/orderController');

const router = express.Router();

router.post('/', auth, createOrder);
router.get('/mine', auth, getMyOrders);

module.exports = router;
