const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getForecast } = require('../controllers/forecastController');

router.use(authenticate);
router.get('/', checkPermission('view_forecast'), getForecast);

module.exports = router;