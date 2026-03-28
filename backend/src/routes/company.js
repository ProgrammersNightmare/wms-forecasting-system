const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const companyController = require('../controllers/companyController');

router.use(authenticate);

// Get company info (authenticated users)
router.get('/', companyController.getCompanyInfo);

// Update company info (Admin/Manager only)
router.put('/', checkPermission('manage_company'), companyController.updateCompanyInfo);

module.exports = router;