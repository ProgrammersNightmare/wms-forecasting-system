const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');
const { getAll, create, update, delete: deleteUser } = require('../controllers/userController');

router.use(authenticate);
router.use(checkRole('Admin'));

router.get('/', getAll);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', deleteUser);

module.exports = router;