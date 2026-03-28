// Get all testimonials
exports.getAllTestimonials = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const { isActive, isFeatured } = req.query;
    const where = {};
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured === 'true';
    }

    const testimonials = await Testimonial.findAll({
      where,
      order: [['displayOrder', 'ASC'], ['createdAt', 'DESC']]
    });

    res.json({ success: true, data: testimonials });
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch testimonials' });
  }
};

// Get single testimonial
exports.getTestimonialById = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonial = await Testimonial.findByPk(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    res.json({ success: true, data: testimonial });
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch testimonial' });
  }
};

// Create testimonial
exports.createTestimonial = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonial = await Testimonial.create(req.body);
    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({ success: false, message: 'Failed to create testimonial' });
  }
};

// Update testimonial
exports.updateTestimonial = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonial = await Testimonial.findByPk(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    await testimonial.update(req.body);
    res.json({ success: true, data: testimonial });
  } catch (error) {
    console.error('Error updating testimonial:', error);
    res.status(500).json({ success: false, message: 'Failed to update testimonial' });
  }
};

// Delete testimonial
exports.deleteTestimonial = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonial = await Testimonial.findByPk(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ success: false, message: 'Testimonial not found' });
    }

    await testimonial.destroy();
    res.json({ success: true, message: 'Testimonial deleted successfully' });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    res.status(500).json({ success: false, message: 'Failed to delete testimonial' });
  }
};

// Get public testimonials
exports.getPublicTestimonials = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonials = await Testimonial.findAll({
      where: { isActive: true },
      order: [['displayOrder', 'ASC'], ['createdAt', 'DESC']],
      attributes: ['id', 'clientName', 'clientTitle', 'clientCompany', 'content', 
                   'rating', 'clientImageUrl', 'companyLogoUrl', 'projectType']
    });

    res.json({ success: true, data: testimonials });
  } catch (error) {
    console.error('Error fetching public testimonials:', error);
    res.json({ success: true, data: [] });
  }
};

// Get featured testimonials
exports.getFeaturedTestimonials = async (req, res) => {
  try {
    const { Testimonial } = req.db;
    const testimonials = await Testimonial.findAll({
      where: { isActive: true, isFeatured: true },
      order: [['displayOrder', 'ASC']],
      limit: 6,
      attributes: ['id', 'clientName', 'clientTitle', 'clientCompany', 'content', 
                   'rating', 'clientImageUrl', 'companyLogoUrl']
    });

    res.json({ success: true, data: testimonials });
  } catch (error) {
    console.error('Error fetching featured testimonials:', error.message);
    res.json({ success: true, data: [] });
  }
};