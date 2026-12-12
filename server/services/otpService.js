const crypto = require('crypto');

/**
 * Modular OTP generation, hashing, masking, and SMS delivery service.
 * Uses a mock SMS provider in development; swap sendOtpSms() for a real
 * SMS gateway (e.g. MSG91, Twilio, Fast2SMS) in production.
 */

function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(otp, mobileNumber) {
  const secret = process.env.JWT_SECRET || 'mycraft_otp_secret';
  return crypto
    .createHmac('sha256', secret)
    .update(`${mobileNumber}:${otp}`)
    .digest('hex');
}

function maskMobile(mobileNumber) {
  const clean = String(mobileNumber || '');
  if (clean.length <= 4) return clean;
  const prefix = clean.startsWith('+') ? clean.slice(0, 3) + ' ' : '';
  const tail = clean.slice(-4);
  return `${prefix}••••••${tail}`;
}

async function sendOtpSms(mobileNumber, otp) {
  if (process.env.SMS_API_KEY && process.env.NODE_ENV === 'production') {
    // Placeholder for production SMS gateway integration
    // await smsClient.send({ to: mobileNumber, text: `Your MyCraft OTP is ${otp}` });
    return { provider: 'sms_gateway', delivered: true };
  }

  // Development mock SMS provider (logged on server console only)
  console.log(`\n[MOCK SMS] MyCraft OTP for ${mobileNumber}: ${otp} (valid for 5 minutes)\n`);
  return { provider: 'mock', delivered: true };
}

module.exports = {
  generateOtp,
  hashOtp,
  maskMobile,
  sendOtpSms,
};
