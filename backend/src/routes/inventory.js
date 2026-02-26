const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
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
router.post('/', checkPermission('add_inventory'), create);
router.put('/:id', checkPermission('update_inventory'), update);
router.delete('/:id', checkPermission('delete_inventory'), deleteItem);

module.exports = router;