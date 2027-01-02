const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using MONGO_URI from server/.env.
 * If MONGO_URI is missing or still a placeholder, log a helpful warning
 * so the server can still start and report status on /api/health.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || uri === 'your_mongodb_atlas_connection_string') {
    console.warn('MongoDB skipped: set MONGO_URI in server/.env to connect to Atlas.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return false;
  }
};

module.exports = connectDB;
