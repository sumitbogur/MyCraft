const express = require('express');
const auth = require('../middleware/auth');
const { register, login, getMe } = require('../controllers/authController');
const {
  sendArtisanOtp,
  resendArtisanOtp,
  verifyArtisanOtp,
  demoArtisanLogin,
  verifyBuyerOtp,
  demoBuyerLogin,
  logout,
} = require('../controllers/otpAuthController');

const router = express.Router();

// Email + password routes (Buyer / Admin)
router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getMe);
router.post('/logout', logout);

// Artisan Mobile OTP routes
router.post('/artisan/send-otp', sendArtisanOtp);
router.post('/artisan/resend-otp', resendArtisanOtp);
router.post('/artisan/verify-otp', verifyArtisanOtp);
router.post('/artisan/demo-login', demoArtisanLogin);

// Buyer Mobile OTP routes
router.post('/buyer/send-otp', sendArtisanOtp);
router.post('/buyer/resend-otp', resendArtisanOtp);
router.post('/buyer/verify-otp', verifyBuyerOtp);
router.post('/buyer/demo-login', demoBuyerLogin);

module.exports = router;
