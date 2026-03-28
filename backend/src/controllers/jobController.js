const { Op } = require('sequelize');
const { JobOpening, JobApplication, User, sequelize } = require('../models');

// ==================== JOB OPENINGS ====================

// Get all job openings (public)
exports.getAllJobs = async (req, res) => {
  try {
    const { department, type, search } = req.query;

    const whereClause = {
      status: 'open'
    };

    if (department) whereClause.department = department;
    if (type) whereClause.type = type;

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const jobs = await JobOpening.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    });

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single job by slug (public)
exports.getJobBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const job = await JobOpening.findOne({
      where: { slug }
    });

    if (!job) {
      return res.status(404).json({ message: 'Job opening not found' });
    }

    // Increment view count
    await job.increment('view_count');

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all jobs for admin/HR
exports.getAllJobsAdmin = async (req, res) => {
  try {
    const { status } = req.query;
    const whereClause = {};

    if (status) whereClause.status = status;

    const jobs = await JobOpening.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    });

    res.json(jobs);
  } catch (error) {
    console.error('Get admin jobs error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create job opening (Admin/Manager/HR)
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      slug,
      department,
      location,
      type,
      description,
      requirements,
      responsibilities,
      salary_range,
      benefits,
      application_email,
      deadline
    } = req.body;

    // Check if slug exists
    const existing = await JobOpening.findOne({ where: { slug } });
    if (existing) {
      return res.status(400).json({ message: 'Slug already exists' });
    }

    const job = await JobOpening.create({
      title,
      slug,
      department,
      location,
      type,
      description,
      requirements,
      responsibilities,
      salary_range,
      benefits,
      posted_by: req.user.id,
      application_email,
      deadline: deadline ? new Date(deadline) : null
    });

    res.status(201).json({ message: 'Job opening created successfully', job });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update job opening
exports.updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await JobOpening.findByPk(id);

    if (!job) {
      return res.status(404).json({ message: 'Job opening not found' });
    }

    const updateData = req.body;
    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline);
    }

    await job.update(updateData);
    res.json({ message: 'Job opening updated successfully', job });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete job opening
exports.deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await JobOpening.findByPk(id);

    if (!job) {
      return res.status(404).json({ message: 'Job opening not found' });
    }

    await job.destroy();
    res.json({ message: 'Job opening deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get departments (for filtering)
exports.getDepartments = async (req, res) => {
  try {
    const departments = await JobOpening.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('department')), 'department']],
      where: { status: 'open' },
      raw: true
    });

    res.json(departments.map(d => d.department));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ==================== JOB APPLICATIONS ====================

// Get all job applications (admin/HR only)
exports.getAllApplications = async (req, res) => {
  try {
    const { status, jobId } = req.query;
    const where = {};
    
    if (status) {
      where.status = status;
    }
    if (jobId) {
      where.job_id = jobId;
    }

    const applications = await JobApplication.findAll({
      where,
      include: [
        { 
          model: JobOpening, 
          as: 'Job', 
          attributes: ['id', 'title', 'department', 'location'] 
        },
        { 
          model: User, 
          as: 'Reviewer', 
          attributes: ['id', 'username', 'email'] 
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
};

// Get single application
exports.getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await JobApplication.findByPk(id, {
      include: [
        { 
          model: JobOpening, 
          as: 'Job', 
          attributes: ['id', 'title', 'department', 'location', 'description'] 
        },
        { 
          model: User, 
          as: 'Reviewer', 
          attributes: ['id', 'username', 'email'] 
        }
      ]
    });
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.json({ success: true, data: application });
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch application', error: error.message });
  }
};

// Create application (public)
exports.createApplication = async (req, res) => {
  try {
    const {
      jobId,
      firstName,
      lastName,
      email,
      phone,
      resumeUrl,
      coverLetter,
      portfolioUrl,
      linkedinUrl,
      experience,
      education,
      skills
    } = req.body;

    // Verify job exists and is open
    const job = await JobOpening.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job opening not found' });
    }
    if (job.status !== 'open') {
      return res.status(400).json({ success: false, message: 'This position is no longer accepting applications' });
    }

    const application = await JobApplication.create({
      job_id: jobId,
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      resume_url: resumeUrl,
      cover_letter: coverLetter,
      portfolio_url: portfolioUrl,
      linkedin_url: linkedinUrl,
      experience,
      education,
      skills,
      status: 'new'
    });

    res.status(201).json({ 
      success: true, 
      message: 'Application submitted successfully',
      data: application 
    });
  } catch (error) {
    console.error('Error creating application:', error);
    res.status(500).json({ success: false, message: 'Failed to submit application', error: error.message });
  }
};

// Update application status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const application = await JobApplication.findByPk(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const updateData = { status };
    if (notes !== undefined) {
      updateData.notes = notes;
    }
    if (status !== application.status) {
      updateData.reviewed_by = req.user.id;
      updateData.reviewed_at = new Date();
    }

    await application.update(updateData);
    
    // Fetch updated application with associations
    const updatedApplication = await JobApplication.findByPk(id, {
      include: [
        { model: JobOpening, as: 'Job', attributes: ['id', 'title', 'department'] },
        { model: User, as: 'Reviewer', attributes: ['id', 'username', 'email'] }
      ]
    });
    
    res.json({ success: true, data: updatedApplication });
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ success: false, message: 'Failed to update application', error: error.message });
  }
};

// Delete application
exports.deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await JobApplication.findByPk(id);
    
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await application.destroy();
    res.json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Error deleting application:', error);
    res.status(500).json({ success: false, message: 'Failed to delete application', error: error.message });
  }
};

// Get applications by job
exports.getApplicationsByJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    
    // Verify job exists
    const job = await JobOpening.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job opening not found' });
    }

    const applications = await JobApplication.findAll({
      where: { job_id: jobId },
      include: [
        { 
          model: User, 
          as: 'Reviewer', 
          attributes: ['id', 'username'] 
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
};

// Get application statistics (for dashboard)
exports.getApplicationStats = async (req, res) => {
  try {
    const stats = await JobApplication.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const total = await JobApplication.count();
    const newThisWeek = await JobApplication.count({
      where: {
        created_at: {
          [Op.gte]: sequelize.literal('DATE_SUB(NOW(), INTERVAL 7 DAY)')
        }
      }
    });

    res.json({
      success: true,
      data: {
        byStatus: stats,
        total,
        newThisWeek
      }
    });
  } catch (error) {
    console.error('Error fetching application stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics', error: error.message });
  }
};