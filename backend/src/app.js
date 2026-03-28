const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

// Import database configurations
const { masterSequelize, defaultSequelize, testConnection } = require('./config/database');

// Import middleware
const { tenantMiddleware } = require('./middleware/tenant');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const inventoryRoutes = require('./routes/inventory');
const transactionRoutes = require('./routes/transactions');
const dashboardRoutes = require('./routes/dashboard');
const forecastRoutes = require('./routes/forecast');
const blogRoutes = require('./routes/blog');
const companyRoutes = require('./routes/company');
const contactRoutes = require('./routes/contact');
const jobRoutes = require('./routes/jobs');
const auditRoutes = require('./routes/audit');
const reportRoutes = require('./routes/reports');
const publicRoutes = require('./routes/public');
const conversationRoutes = require('./routes/conversations');
const locationRoutes = require('./routes/locations');
const serviceRoutes = require('./routes/services');
const testimonialRoutes = require('./routes/testimonials');
const platformRoutes = require('./routes/platform');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// PLATFORM ROUTES (Public, no tenant needed)
// ==========================================
app.use('/api/platform', platformRoutes);

// ==========================================
// PUBLIC ROUTES (No tenant required)
// ==========================================
app.use('/api/public', publicRoutes);

// ==========================================
// HEALTH CHECK (No tenant required)
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'WMS System Running',
    multiTenant: true,
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// TENANT MIDDLEWARE (Applied to all routes below)
// ==========================================
app.use('/api', tenantMiddleware);

// ==========================================
// PROTECTED ROUTES (Require tenant context)
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/testimonials', testimonialRoutes);

// Debug endpoint to check tenant resolution
app.get('/api/debug/tenant', (req, res) => {
  res.json({
    success: true,
    tenant: req.tenant ? {
      id: req.tenant.id,
      subdomain: req.tenant.subdomain,
      databaseName: req.tenant.databaseName,
      companyName: req.tenant.companyName,
      status: req.tenant.status,
      plan: req.tenant.plan
    } : null,
    database: req.db ? 'Connected' : 'Not connected',
    timestamp: new Date().toISOString()
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('ERROR:', err.message);
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// ==========================================
// INITIALIZATION
// ==========================================
const initializeApp = async () => {
  try {
    // Test all database connections
    await testConnection();
    
    // Sync master database (tenants, subscriptions)
    // Use alter: true in development, false in production
    const alterMode = process.env.NODE_ENV === 'development';
    await masterSequelize.sync({ alter: alterMode });
    console.log('✅ Master database synchronized.');
    
    // Note: We don't sync default database here anymore
    // It's synced on-demand via tenant middleware or when needed
    
    return app;
  } catch (error) {
    console.error('❌ Failed to initialize app:', error);
    throw error;
  }
};

module.exports = { app, initializeApp };