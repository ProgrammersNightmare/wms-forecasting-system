const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const blogController = require('../controllers/blogController');
const jobController = require('../controllers/jobController');
const contactController = require('../controllers/contactController');

// Company info - public
router.get('/company', companyController.getCompanyInfo);
router.get('/company/team', companyController.getTeamMembers);

// Blog - public
router.get('/blog', blogController.getAllPosts);
router.get('/blog/:slug', blogController.getPostBySlug);
router.get('/blog/categories/all', blogController.getCategories);

// Jobs - public
router.get('/jobs', jobController.getAllJobs);
router.get('/jobs/:slug', jobController.getJobBySlug);
router.get('/jobs/departments/all', jobController.getDepartments);

// Contact - public
router.post('/contact', contactController.submitMessage);

module.exports = router;