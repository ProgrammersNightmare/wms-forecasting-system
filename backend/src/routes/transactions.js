const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getAll, create } = require('../controllers/transactionController');

router.use(authenticate);

router.get('/', checkPermission('view_transaction'), getAll);
router.post('/', checkPermission('create_transaction'), create);

module.exports = router;