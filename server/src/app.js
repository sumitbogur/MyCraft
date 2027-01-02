const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const productRoutes = require('./routes/products');
const artisanRoutes = require('./routes/artisans');
const authRoutes = require('./routes/auth');
const studioRoutes = require('./routes/studio');
const verifyRoutes = require('./routes/verify');
const orderRoutes = require('./routes/orders');
const bulkRoutes = require('./routes/bulk');
const adminRoutes = require('./routes/admin');
const pricingRoutes = require('./routes/pricing');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  res.json({
    ok: true,
    service: 'MyCraft API',
    db: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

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

// 404 & centralized error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
