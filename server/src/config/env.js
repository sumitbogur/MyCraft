const path = require('path');
const dotenv = require('dotenv');

// Always resolve server/.env regardless of working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const REQUIRED_VARS = ['MONGO_URI', 'JWT_SECRET'];

function validateEnv() {
  const missing = REQUIRED_VARS.filter((k) => !process.env[k] || !process.env[k].trim());
  if (missing.length > 0) {
    console.warn(`[env] Missing required variable(s): ${missing.join(', ')}`);
  }

  const aiKey = (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
  if (!aiKey) {
    console.warn('[env] No GEMINI_API_KEY (or legacy AI_API_KEY) set — AI Studio will run in fallback mode.');
  }

  if (!process.env.ADMIN_INVITE_CODE || !process.env.ADMIN_INVITE_CODE.trim()) {
    console.warn('[env] ADMIN_INVITE_CODE is not set — admin registration is locked until configured.');
  }

  if (process.env.NODE_ENV !== 'production') {
    console.warn('[env] Development mode active: demo-login endpoints and devOtp responses are ENABLED.');
  }
}

module.exports = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || '',
  GEMINI_API_KEY: (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim(),
  ARTISAN_HOURLY_RATE: Number(process.env.ARTISAN_HOURLY_RATE) || 180,
  validateEnv,
};
