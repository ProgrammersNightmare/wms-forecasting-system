const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const conversationController = require('../controllers/conversationController');

router.use(authenticate);

router.get('/rooms', conversationController.getRooms);
router.get('/users', conversationController.getUsers);
router.get('/private-list', conversationController.getPrivateConversations); // ADD THIS
router.get('/', conversationController.getConversations);
router.post('/', checkPermission('send_messages'), conversationController.sendMessage);
router.put('/read', conversationController.markAsRead);
router.get('/unread-count', conversationController.getUnreadCount);

module.exports = router;