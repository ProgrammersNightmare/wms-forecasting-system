const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const jobController = require('../controllers/jobController');

// Public routes (no authentication required)
router.get('/public', jobController.getAllJobs);
router.get('/public/departments', jobController.getDepartments);
router.get('/public/:slug', jobController.getJobBySlug);

// Public application submission (no authentication required)
router.post('/applications', jobController.createApplication);

// Protected routes (authentication required)
router.use(authenticate);

// Admin/HR routes - Job Management
router.get('/admin/all', checkPermission('manage_jobs'), jobController.getAllJobsAdmin);
router.post('/', checkPermission('manage_jobs'), jobController.createJob);
router.put('/:id', checkPermission('manage_jobs'), jobController.updateJob);
router.delete('/:id', checkPermission('manage_jobs'), jobController.deleteJob);

// Admin/HR routes - Application Management
router.get('/applications/all', checkPermission('manage_jobs'), jobController.getAllApplications);
router.get('/applications/stats', checkPermission('manage_jobs'), jobController.getApplicationStats);
router.get('/applications/:id', checkPermission('manage_jobs'), jobController.getApplicationById);
router.get('/:jobId/applications', checkPermission('manage_jobs'), jobController.getApplicationsByJob);
router.put('/applications/:id/status', checkPermission('manage_jobs'), jobController.updateApplicationStatus);
router.delete('/applications/:id', checkPermission('manage_jobs'), jobController.deleteApplication);

module.exports = router;