const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const testimonialController = require('../controllers/testimonialController');

// Public routes
router.get('/public', testimonialController.getPublicTestimonials);
router.get('/public/featured', testimonialController.getFeaturedTestimonials);

// Protected admin routes
router.get('/', authenticate, testimonialController.getAllTestimonials);
router.get('/:id', authenticate, testimonialController.getTestimonialById);
router.post('/', authenticate, testimonialController.createTestimonial);
router.put('/:id', authenticate, testimonialController.updateTestimonial);
router.delete('/:id', authenticate, testimonialController.deleteTestimonial);

module.exports = router;