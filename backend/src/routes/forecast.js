const express = require('express');
const router = express.Router();
const forecastController = require('../controllers/forecastController');
const { authenticate } = require('../middleware/auth');

// All forecast routes require authentication
router.use(authenticate);

// ============================================
// FORECAST ROUTES - Matching axios.js structure
// ============================================

// GET /api/forecast/products - Get all products for dropdown
router.get('/products', forecastController.getProducts);

// GET /api/forecast/all - Get all forecasts overview  
router.get('/all', forecastController.getAllForecasts);

// GET /api/forecast/product/:productId - Get forecast for specific product
router.get('/product/:productId', forecastController.getAccurateForecast);

// POST /api/forecast/product/:productId/run - Run/training forecast
router.post('/product/:productId/run', forecastController.runForecast);

module.exports = router;