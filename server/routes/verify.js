const express = require('express');
const { verifyPassport } = require('../controllers/verifyController');

const router = express.Router();

router.get('/:code', verifyPassport);

module.exports = router;
