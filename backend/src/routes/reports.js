const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getInventoryReport, getTransactionReport } = require('../controllers/reportController');

router.use(authenticate);

router.get('/inventory', checkPermission('view_reports'), getInventoryReport);
router.get('/transactions', checkPermission('view_reports'), getTransactionReport);

module.exports = router;