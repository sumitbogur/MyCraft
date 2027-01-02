const express = require('express');
const auth = require('../middleware/auth');
const { createOrder, getMyOrders, cancelOrder } = require('../controllers/orderController');

const router = express.Router();

router.post('/', auth, createOrder);
router.get('/mine', auth, getMyOrders);
router.patch('/:id/cancel', auth, cancelOrder);

module.exports = router;
