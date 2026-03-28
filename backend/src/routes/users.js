const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');
const userController = require('../controllers/userController');

// DEBUG: Log all requests to users route
router.use((req, res, next) => {
  console.log('>>> USERS ROUTE:', req.method, req.path);
  console.log('>>> req.db exists:', !!req.db);
  if (req.db) {
    console.log('>>> req.db keys:', Object.keys(req.db));
    console.log('>>> req.db.User exists:', !!req.db.User);
    console.log('>>> req.db.User type:', typeof req.db.User);
    console.log('>>> req.db.User.findOne type:', typeof req.db.User?.findOne);
  }
  next();
});

router.use(authenticate);
router.use(checkRole('Admin'));

router.get('/', userController.getAll);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);

module.exports = router;