const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const locationController = require('../controllers/locationController');

// Public routes
router.get('/public', locationController.getPublicLocations);
router.get('/public/:id', locationController.getLocationById);

// Protected admin routes
router.get('/', authenticate, locationController.getAllLocations);
router.get('/:id', authenticate, locationController.getLocationById);
router.post('/', authenticate, locationController.createLocation);
router.put('/:id', authenticate, locationController.updateLocation);
router.delete('/:id', authenticate, locationController.deleteLocation);

module.exports = router;