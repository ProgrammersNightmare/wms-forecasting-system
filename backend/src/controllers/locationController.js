const { Location } = require('../models');

// Get all locations
exports.getAllLocations = async (req, res) => {
  try {
    const { isActive } = req.query;
    const where = {};
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const locations = await Location.findAll({
      where,
      order: [['displayOrder', 'ASC'], ['name', 'ASC']]
    });

    res.json({ success: true, data: locations });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch locations' });
  }
};

// Get single location
exports.getLocationById = async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id);
    
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }

    res.json({ success: true, data: location });
  } catch (error) {
    console.error('Error fetching location:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch location' });
  }
};

// Create location
exports.createLocation = async (req, res) => {
  try {
    const location = await Location.create(req.body);
    res.status(201).json({ success: true, data: location });
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ success: false, message: 'Failed to create location' });
  }
};

// Update location
exports.updateLocation = async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id);
    
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }

    await location.update(req.body);
    res.json({ success: true, data: location });
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ success: false, message: 'Failed to update location' });
  }
};

// Delete location
exports.deleteLocation = async (req, res) => {
  try {
    const location = await Location.findByPk(req.params.id);
    
    if (!location) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }

    await location.destroy();
    res.json({ success: true, message: 'Location deleted successfully' });
  } catch (error) {
    console.error('Error deleting location:', error);
    res.status(500).json({ success: false, message: 'Failed to delete location' });
  }
};

// Get public locations (only active)
exports.getPublicLocations = async (req, res) => {
  try {
    const locations = await Location.findAll({
      where: { isActive: true },
      order: [['displayOrder', 'ASC'], ['name', 'ASC']],
      attributes: ['id', 'name', 'address', 'city', 'state', 'zipCode', 'country', 
                   'phone', 'email', 'managerName', 'operatingHours', 'latitude', 
                   'longitude', 'imageUrl', 'description', 'facilities']
    });

    res.json({ success: true, data: locations });
  } catch (error) {
    console.error('Error fetching public locations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch locations' });
  }
};