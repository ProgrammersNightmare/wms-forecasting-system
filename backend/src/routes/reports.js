const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { 
  getInventoryReport, 
  getTransactionReport, 
  downloadPDF, 
  downloadExcel,
  uploadBatch 
} = require('../controllers/reportController');

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

router.get('/inventory', checkPermission('view_reports'), getInventoryReport);
router.get('/transactions', checkPermission('view_reports'), getTransactionReport);
router.get('/download/pdf/:type', checkPermission('view_reports'), downloadPDF);
router.get('/download/excel/:type', checkPermission('view_reports'), downloadExcel);
router.post('/upload', checkPermission('add_inventory'), upload.single('file'), uploadBatch);

module.exports = router;