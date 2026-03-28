const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { auditLogger } = require('../middleware/auditLogger'); // ADD THIS LINE
const { getAll, create, getReceipt } = require('../controllers/transactionController');

router.use(authenticate);

router.get('/', checkPermission('view_transaction'), getAll);
router.get('/receipt/:receiptNumber', checkPermission('view_transaction'), getReceipt);

// ADD AUDIT LOGGING:
router.post('/', 
  checkPermission('create_transaction'), 
  auditLogger('CREATE_TRANSACTION', 'Transaction', (req, data) => data?.id || null),
  create
);

module.exports = router;