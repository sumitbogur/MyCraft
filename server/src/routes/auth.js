const express = require('express');
const auth = require('../middleware/auth');
const { register, login, getMe, getAdminRegisterConfig } = require('../controllers/authController');
const {
  sendArtisanOtp,
  resendArtisanOtp,
  verifyArtisanOtp,
  demoArtisanLogin,
  verifyCustomerOtp,
  demoCustomerLogin,
  demoAdminLogin,
  logout,
} = require('../controllers/otpAuthController');

const router = express.Router();

// Email + password routes (Customer / Admin)
router.get('/admin/register-config', getAdminRegisterConfig);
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

// Admin demo login (development only)
router.post('/admin/demo-login', demoAdminLogin);

module.exports = router;
