// Get all services
exports.getAllServices = async (req, res) => {
  try {
    const { Service } = req.db;
    const { isActive, isFeatured } = req.query;
    const where = {};
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured === 'true';
    }

    const services = await Service.findAll({
      where,
      order: [['displayOrder', 'ASC'], ['title', 'ASC']]
    });

    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch services' });
  }
};

// Get single service
exports.getServiceById = async (req, res) => {
  try {
    const { Service } = req.db;
    const service = await Service.findByPk(req.params.id);
    
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, data: service });
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch service' });
  }
};

// Get service by slug
exports.getServiceBySlug = async (req, res) => {
  try {
    const { Service } = req.db;
    const service = await Service.findOne({ 
      where: { slug: req.params.slug, isActive: true } 
    });
    
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({ success: true, data: service });
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch service' });
  }
};

// Create service
exports.createService = async (req, res) => {
  try {
    const { Service } = req.db;
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ success: false, message: 'Failed to create service' });
  }
};

// Update service
exports.updateService = async (req, res) => {
  try {
    const { Service } = req.db;
    const service = await Service.findByPk(req.params.id);
    
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    await service.update(req.body);
    res.json({ success: true, data: service });
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ success: false, message: 'Failed to update service' });
  }
};

// Delete service
exports.deleteService = async (req, res) => {
  try {
    const { Service } = req.db;
    const service = await Service.findByPk(req.params.id);
    
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    await service.destroy();
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ success: false, message: 'Failed to delete service' });
  }
};

// Get public services
exports.getPublicServices = async (req, res) => {
  try {
    const { Service } = req.db;
    const services = await Service.findAll({
      where: { isActive: true },
      order: [['displayOrder', 'ASC'], ['title', 'ASC']],
      attributes: ['id', 'title', 'slug', 'description', 'shortDescription', 'icon', 
                   'imageUrl', 'features', 'benefits', 'isFeatured']
    });

    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Error fetching public services:', error);
    res.json({ success: true, data: [] });
  }
};

// Get featured services
exports.getFeaturedServices = async (req, res) => {
  try {
    const { Service } = req.db;
    const services = await Service.findAll({
      where: { isActive: true, isFeatured: true },
      order: [['displayOrder', 'ASC']],
      limit: 6,
      attributes: ['id', 'title', 'slug', 'shortDescription', 'icon', 'imageUrl']
    });

    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Error fetching featured services:', error.message);
    res.json({ success: true, data: [] });
  }
};