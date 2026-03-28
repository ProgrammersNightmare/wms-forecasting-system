const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const blogController = require('../controllers/blogController');

// Public routes (no auth needed)
router.get('/categories', blogController.getCategories);

router.use(authenticate);

// Admin routes
router.get('/admin/all', checkPermission('manage_blog'), blogController.getAllPostsAdmin);
router.post('/', checkPermission('manage_blog'), blogController.createPost);
router.put('/:id', checkPermission('manage_blog'), blogController.updatePost);
router.delete('/:id', checkPermission('manage_blog'), blogController.deletePost);

// Categories (Admin/Manager only) - protected routes
router.post('/categories', checkPermission('manage_blog'), blogController.createCategory);
router.put('/categories/:id', checkPermission('manage_blog'), blogController.updateCategory);
router.delete('/categories/:id', checkPermission('manage_blog'), blogController.deleteCategory);

module.exports = router;