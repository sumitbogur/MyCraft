const express = require('express');
const auth = require('../middleware/auth');
const { register, login, getMe } = require('../controllers/authController');
const {
  sendArtisanOtp,
  resendArtisanOtp,
  verifyArtisanOtp,
  demoArtisanLogin,
  verifyCustomerOtp,
  demoCustomerLogin,
  logout,
} = require('../controllers/otpAuthController');

const router = express.Router();

// Email + password routes (Customer / Admin)
router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, getMe);
router.post('/logout', logout);

// Artisan Mobile OTP routes
router.post('/artisan/send-otp', sendArtisanOtp);
router.post('/artisan/resend-otp', resendArtisanOtp);
router.post('/artisan/verify-otp', verifyArtisanOtp);
router.post('/artisan/demo-login', demoArtisanLogin);

// Customer Mobile OTP routes
router.post('/customer/send-otp', sendArtisanOtp);
router.post('/customer/resend-otp', resendArtisanOtp);
router.post('/customer/verify-otp', verifyCustomerOtp);
router.post('/customer/demo-login', demoCustomerLogin);

module.exports = router;
