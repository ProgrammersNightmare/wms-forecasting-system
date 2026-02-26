const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getLogs } = require('../controllers/auditController');

router.use(authenticate);
router.get('/', checkPermission('view_audit_logs'), getLogs);

module.exports = router;