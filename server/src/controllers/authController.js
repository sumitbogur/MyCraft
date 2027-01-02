const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Artisan = require('../models/Artisan');

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

/**
 * POST /api/auth/register
 * Registers a customer, artisan, or admin account.
 * In production, admin self-registration requires a matching ADMIN_INVITE_CODE env value.
 */
exports.register = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { name, email, password, role, language, craft, state, city, inviteCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const safeRole = ['artisan', 'admin', 'customer'].includes(role) ? role : 'customer';

    if (safeRole === 'admin' && process.env.NODE_ENV === 'production') {
      const expectedCode = (process.env.ADMIN_INVITE_CODE || '').trim();
      if (!expectedCode || String(inviteCode || '').trim() !== expectedCode) {
        return res.status(403).json({
          message: 'Valid admin invite code is required to register an admin account in production.',
        });
      }
    }
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: safeRole,
      language: language || 'en',
    });

    let artisan = null;
    if (safeRole === 'artisan') {
      artisan = await Artisan.create({
        userId: user._id,
        displayName: name,
        craft: craft || 'Handmade Craft',
        state: state || 'India',
        city: city || '',
        approved: false, // Admin approves new artisans in Step 11
      });
    }

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, language: user.language },
      artisan,
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

/**
 * POST /api/auth/login
 * Authenticates email + password and returns a JWT.
 */
exports.login = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const artisan =
      user.role === 'artisan' ? await Artisan.findOne({ userId: user._id }) : null;

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, language: user.language },
      artisan,
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

/**
 * GET /api/auth/me
 * Returns the currently logged-in user (protected by auth middleware).
 */
exports.getMe = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }

  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const artisan =
      user.role === 'artisan' ? await Artisan.findOne({ userId: user._id }) : null;

    res.json({ user, artisan });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile', error: error.message });
  }
};
