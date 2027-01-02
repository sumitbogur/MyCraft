const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Artisan = require('../models/Artisan');
const OtpSession = require('../models/OtpSession');
const {
  generateOtp,
  hashOtp,
  maskMobile,
  sendOtpSms,
} = require('../services/otpService');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 5;
const MAX_REQUESTS_WINDOW = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

let indexesSynced = false;
async function ensureSparseIndexes() {
  if (indexesSynced) return;
  try {
    await User.syncIndexes();
    indexesSynced = true;
  } catch (err) {
    console.warn('User index sync warning:', err.message);
  }
}

function normalizeMobile(countryCode = '+91', mobile = '') {
  const digits = String(mobile).replace(/\D/g, '');
  const code = String(countryCode || '+91').trim();
  if (!/^\d{10}$/.test(digits)) return null;
  return `${code}${digits}`;
}

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, mobileNumber: user.mobileNumber },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * POST /api/auth/artisan/send-otp
 * Validates mobile number, enforces rate limit & cooldown, hashes & stores 6-digit OTP.
 */
exports.sendArtisanOtp = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { countryCode = '+91', mobileNumber } = req.body;
    const normalized = normalizeMobile(countryCode, mobileNumber);
    if (!normalized) {
      return res
        .status(400)
        .json({ message: 'Please enter a valid 10-digit mobile number.' });
    }

    // Rate-limit: max 5 OTP requests in 15 minutes for this mobile number
    const windowStart = new Date(Date.now() - RATE_WINDOW_MS);
    const recentCount = await OtpSession.countDocuments({
      mobileNumber: normalized,
      createdAt: { $gte: windowStart },
    });
    if (recentCount >= MAX_REQUESTS_WINDOW) {
      return res.status(429).json({
        message: 'Too many OTP requests. Please try again after 15 minutes.',
      });
    }

    // Enforce 60-second cooldown if an active OTP was just sent
    const latest = await OtpSession.findOne({
      mobileNumber: normalized,
      used: false,
    }).sort({ createdAt: -1 });

    if (latest) {
      const elapsed = Date.now() - new Date(latest.lastSentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          message: `Please wait ${retryAfter}s before requesting another OTP.`,
          retryAfterSeconds: retryAfter,
        });
      }
      // Invalidate previous unused OTP
      latest.used = true;
      await latest.save();
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp, normalized);

    await OtpSession.create({
      mobileNumber: normalized,
      otpHash,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
      attempts: 0,
      resendCount: 0,
      lastSentAt: new Date(),
      used: false,
    });

    await sendOtpSms(normalized, otp);

    res.json({
      ok: true,
      mobileNumber: normalized,
      maskedMobile: maskMobile(normalized),
      expiresInSeconds: 300,
      cooldownSeconds: 60,
      message: 'Verification code sent to your mobile number.',
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to send OTP', error: error.message });
  }
};

/**
 * POST /api/auth/artisan/resend-otp
 * Resends a fresh 6-digit OTP after the 60-second cooldown.
 */
exports.resendArtisanOtp = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { countryCode = '+91', mobileNumber } = req.body;
    const normalized = String(mobileNumber || '').startsWith('+')
      ? String(mobileNumber).trim()
      : normalizeMobile(countryCode, mobileNumber);

    if (!normalized || !/^\+\d{11,14}$/.test(normalized)) {
      return res.status(400).json({ message: 'Valid mobile number is required.' });
    }

    const latest = await OtpSession.findOne({
      mobileNumber: normalized,
      used: false,
    }).sort({ createdAt: -1 });

    if (latest) {
      const elapsed = Date.now() - new Date(latest.lastSentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res.status(429).json({
          message: `Please wait ${retryAfter}s before resending OTP.`,
          retryAfterSeconds: retryAfter,
        });
      }
      if (latest.resendCount >= 4) {
        return res.status(429).json({
          message: 'Maximum resend attempts reached. Please try again later.',
        });
      }
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp, normalized);

    if (latest) {
      latest.otpHash = otpHash;
      latest.expiresAt = new Date(Date.now() + OTP_TTL_MS);
      latest.attempts = 0;
      latest.resendCount += 1;
      latest.lastSentAt = new Date();
      await latest.save();
    } else {
      await OtpSession.create({
        mobileNumber: normalized,
        otpHash,
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
        attempts: 0,
        resendCount: 1,
        lastSentAt: new Date(),
        used: false,
      });
    }

    await sendOtpSms(normalized, otp);

    res.json({
      ok: true,
      maskedMobile: maskMobile(normalized),
      cooldownSeconds: 60,
      message: 'A new verification code has been sent.',
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to resend OTP', error: error.message });
  }
};

/**
 * POST /api/auth/artisan/verify-otp
 * Verifies the 6-digit OTP, creates/fetches artisan User, and returns JWT.
 */
exports.verifyArtisanOtp = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    await ensureSparseIndexes();

    const { countryCode = '+91', mobileNumber, otp } = req.body;
    const normalized = String(mobileNumber || '').startsWith('+')
      ? String(mobileNumber).trim()
      : normalizeMobile(countryCode, mobileNumber);

    const cleanOtp = String(otp || '').trim();
    if (!normalized || !/^\d{6}$/.test(cleanOtp)) {
      return res
        .status(400)
        .json({ message: 'Valid mobile number and 6-digit OTP are required.' });
    }

    const session = await OtpSession.findOne({
      mobileNumber: normalized,
      used: false,
    }).sort({ createdAt: -1 });

    if (!session) {
      return res
        .status(400)
        .json({ message: 'No active OTP found. Please request a new code.' });
    }

    if (new Date(session.expiresAt).getTime() < Date.now()) {
      session.used = true;
      await session.save();
      return res
        .status(400)
        .json({ message: 'OTP has expired. Please request a new code.' });
    }

    if (session.attempts >= MAX_ATTEMPTS) {
      session.used = true;
      await session.save();
      return res.status(429).json({
        message: 'Too many failed attempts. Please request a new OTP.',
      });
    }

    const submittedHash = hashOtp(cleanOtp, normalized);
    if (submittedHash !== session.otpHash) {
      session.attempts += 1;
      await session.save();
      const remaining = Math.max(0, MAX_ATTEMPTS - session.attempts);
      return res.status(401).json({
        message:
          remaining > 0
            ? `Incorrect OTP. ${remaining} attempt(s) remaining.`
            : 'Incorrect OTP. Maximum attempts reached; request a new code.',
      });
    }

    // Valid OTP — invalidate immediately so it cannot be reused
    session.used = true;
    await session.save();

    // Find existing user by mobileNumber or create new artisan user
    let user = await User.findOne({ mobileNumber: normalized });
    if (!user) {
      user = await User.create({
        name: 'Artisan',
        mobileNumber: normalized,
        isMobileVerified: true,
        role: 'artisan',
        language: 'en',
      });
    } else {
      if (user.role !== 'artisan') {
        return res.status(403).json({
          message: 'This mobile number is registered under a non-artisan role.',
        });
      }
      if (!user.isMobileVerified) {
        user.isMobileVerified = true;
        await user.save();
      }
    }

    let artisan = await Artisan.findOne({ userId: user._id });
    if (!artisan) {
      artisan = await Artisan.create({
        userId: user._id,
        displayName: '',
        state: '',
        craft: '',
        approved: false,
        approvalStatus: 'pending',
        profileCompleted: false,
      });
    }

    const needsProfileCompletion =
      !artisan.profileCompleted && (!artisan.displayName || !artisan.craft || !artisan.state);

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        role: user.role,
        isMobileVerified: user.isMobileVerified,
        language: user.language,
      },
      artisan,
      needsProfileCompletion,
    });
  } catch (error) {
    res.status(500).json({ message: 'OTP verification failed', error: error.message });
  }
};

/**
 * POST /api/auth/artisan/demo-login
 * Development-only helper to sign in as the seeded demo artisan (Ramesh).
 */
exports.demoArtisanLogin = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Demo login is disabled in production' });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const user = await User.findOne({ email: 'ramesh@mycraft.in', role: 'artisan' });
    if (!user) {
      return res.status(404).json({
        message: 'Demo artisan not found. Run "npm run seed" in server/ first.',
      });
    }

    const artisan = await Artisan.findOne({ userId: user._id });
    const token = signToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber,
        role: user.role,
        language: user.language,
      },
      artisan,
    });
  } catch (error) {
    res.status(500).json({ message: 'Demo login failed', error: error.message });
  }
};

/**
 * POST /api/auth/customer/verify-otp
 * Verifies 6-digit OTP for a Customer, creates/fetches customer User, and returns JWT.
 */
exports.verifyCustomerOtp = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    await ensureSparseIndexes();

    const { countryCode = '+91', mobileNumber, otp } = req.body;
    const normalized = String(mobileNumber || '').startsWith('+')
      ? String(mobileNumber).trim()
      : normalizeMobile(countryCode, mobileNumber);

    const cleanOtp = String(otp || '').trim();
    if (!normalized || !/^\d{6}$/.test(cleanOtp)) {
      return res
        .status(400)
        .json({ message: 'Valid mobile number and 6-digit OTP are required.' });
    }

    const session = await OtpSession.findOne({
      mobileNumber: normalized,
      used: false,
    }).sort({ createdAt: -1 });

    if (!session) {
      return res
        .status(400)
        .json({ message: 'No active OTP found. Please request a new code.' });
    }

    if (new Date(session.expiresAt).getTime() < Date.now()) {
      session.used = true;
      await session.save();
      return res
        .status(400)
        .json({ message: 'OTP has expired. Please request a new code.' });
    }

    if (session.attempts >= MAX_ATTEMPTS) {
      session.used = true;
      await session.save();
      return res.status(429).json({
        message: 'Too many failed attempts. Please request a new OTP.',
      });
    }

    const submittedHash = hashOtp(cleanOtp, normalized);
    if (submittedHash !== session.otpHash) {
      session.attempts += 1;
      await session.save();
      const remaining = Math.max(0, MAX_ATTEMPTS - session.attempts);
      return res.status(401).json({
        message:
          remaining > 0
            ? `Incorrect OTP. ${remaining} attempt(s) remaining.`
            : 'Incorrect OTP. Maximum attempts reached; request a new code.',
      });
    }

    session.used = true;
    await session.save();

    let user = await User.findOne({ mobileNumber: normalized });
    if (!user) {
      user = await User.create({
        name: 'Customer',
        mobileNumber: normalized,
        isMobileVerified: true,
        role: 'customer',
        language: 'en',
      });
    } else {
      if (user.role !== 'customer') {
        return res.status(403).json({
          message: 'This mobile number is registered under a non-customer role.',
        });
      }
      if (!user.isMobileVerified) {
        user.isMobileVerified = true;
        await user.save();
      }
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        role: user.role,
        isMobileVerified: user.isMobileVerified,
        language: user.language,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'OTP verification failed', error: error.message });
  }
};

/**
 * POST /api/auth/customer/demo-login
 * Development-only helper to sign in as the seeded demo customer (Ananya Sharma).
 */
exports.demoCustomerLogin = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Demo login is disabled in production' });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const user = await User.findOne({ email: 'customer@mycraft.in', role: 'customer' });
    if (!user) {
      return res.status(404).json({
        message: 'Demo customer not found. Run "npm run seed" in server/ first.',
      });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber,
        role: user.role,
        language: user.language,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Demo login failed', error: error.message });
  }
};

/**
 * POST /api/auth/admin/demo-login
 * Development-only helper to sign in as a demo admin (admin@mycraft.in).
 * Auto-creates the dev demo admin account if missing; disabled in production.
 */
exports.demoAdminLogin = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Demo login is disabled in production' });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    let user = await User.findOne({ email: 'admin@mycraft.in', role: 'admin' });
    if (!user) {
      const passwordHash = await bcrypt.hash('password123', 10);
      user = await User.create({
        name: 'MyCraft Demo Admin',
        email: 'admin@mycraft.in',
        passwordHash,
        role: 'admin',
        language: 'en',
      });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        language: user.language,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Demo admin login failed', error: error.message });
  }
};

/**
 * POST /api/auth/logout
 * Ends the client authentication session.
 */
exports.logout = async (req, res) => {
  res.json({ ok: true, message: 'Logged out successfully' });
};
