const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const serviceController = require('../controllers/serviceController');

// Public routes
router.get('/public', serviceController.getPublicServices);
router.get('/public/featured', serviceController.getFeaturedServices);
router.get('/public/slug/:slug', serviceController.getServiceBySlug);

// Protected admin routes
router.get('/', authenticate, serviceController.getAllServices);
router.get('/:id', authenticate, serviceController.getServiceById);
router.post('/', authenticate, serviceController.createService);
router.put('/:id', authenticate, serviceController.updateService);
router.delete('/:id', authenticate, serviceController.deleteService);

module.exports = router;