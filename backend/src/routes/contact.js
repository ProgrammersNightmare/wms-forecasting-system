const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');
const contactController = require('../controllers/contactController');

router.use(authenticate);
router.use(checkRole('Admin')); // Only Admin can manage contact messages

router.get('/messages', contactController.getAllMessages);
router.get('/messages/:id', contactController.getMessage);
router.put('/messages/:id/read', contactController.markAsRead);
router.put('/messages/:id/reply', contactController.replyMessage);
router.delete('/messages/:id', contactController.deleteMessage);

module.exports = router;