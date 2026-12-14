const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const productRoutes = require('./routes/products');
const artisanRoutes = require('./routes/artisans');
const authRoutes = require('./routes/auth');
const studioRoutes = require('./routes/studio');
const verifyRoutes = require('./routes/verify');
const orderRoutes = require('./routes/orders');
const bulkRoutes = require('./routes/bulk');
const adminRoutes = require('./routes/admin');
const pricingRoutes = require('./routes/pricing');

// Load environment variables from server/.env
dotenv.config();

const app = express();

// Allow requests from the React frontend and parse JSON bodies
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB Atlas
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/artisans', artisanRoutes);
app.use('/api/studio', studioRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bulk', bulkRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pricing', pricingRoutes);

// Health check endpoint (Step 1)
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  res.json({
    ok: true,
    service: 'MyCraft API',
    db: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
