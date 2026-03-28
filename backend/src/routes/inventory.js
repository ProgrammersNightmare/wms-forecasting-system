const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { auditLogger } = require('../middleware/auditLogger'); // ADD THIS LINE
const {
  getAll,
  getById,
  create,
  update,
  delete: deleteItem,
  getLowStock
} = require('../controllers/inventoryController');

router.use(authenticate);

router.get('/', checkPermission('view_inventory'), getAll);
router.get('/low-stock', checkPermission('view_inventory'), getLowStock);
router.get('/:id', checkPermission('view_inventory'), getById);

// ADD AUDIT LOGGING TO THESE ROUTES:
router.post('/', 
  checkPermission('add_inventory'), 
  auditLogger('CREATE_INVENTORY', 'Inventory', (req, data) => data?.id || null),
  create
);

router.put('/:id', 
  checkPermission('update_inventory'), 
  auditLogger('UPDATE_INVENTORY', 'Inventory', (req, data) => req.params.id),
  update
);

router.delete('/:id', 
  checkPermission('delete_inventory'), 
  auditLogger('DELETE_INVENTORY', 'Inventory', (req, data) => req.params.id),
  deleteItem
);

module.exports = router;