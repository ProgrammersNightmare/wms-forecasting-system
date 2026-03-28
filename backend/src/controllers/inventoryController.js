const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const { Inventory } = req.db;
    
    const inventory = await Inventory.findAll({
      where: { is_active: true },
      order: [['created_at', 'DESC']]
    });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const { Inventory } = req.db;
    
    const item = await Inventory.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { Inventory } = req.db;
    const { name, sku, quantity, unit_price, location, description, min_stock_level } = req.body;
    
    const existingSku = await Inventory.findOne({ where: { sku } });
    if (existingSku) {
      return res.status(400).json({ message: 'SKU already exists' });
    }

    const item = await Inventory.create({
      name,
      sku,
      quantity: quantity || 0,
      unit_price,
      location,
      description,
      min_stock_level: min_stock_level || 10
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { Inventory } = req.db;
    const item = await Inventory.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const { name, sku, quantity, unit_price, location, description, min_stock_level } = req.body;
    
    if (sku && sku !== item.sku) {
      const existingSku = await Inventory.findOne({ where: { sku } });
      if (existingSku) {
        return res.status(400).json({ message: 'SKU already exists' });
      }
    }

    await item.update({
      name: name || item.name,
      sku: sku || item.sku,
      quantity: quantity !== undefined ? quantity : item.quantity,
      unit_price: unit_price || item.unit_price,
      location: location || item.location,
      description: description !== undefined ? description : item.description,
      min_stock_level: min_stock_level !== undefined ? min_stock_level : item.min_stock_level
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const { Inventory } = req.db;
    const item = await Inventory.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await item.update({ is_active: false });
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getLowStock = async (req, res) => {
  try {
    const { Inventory, sequelize } = req.db;
    const { Op } = require('sequelize');
    
    const items = await Inventory.findAll({
      where: {
        is_active: true,
        quantity: {
          [Op.lte]: sequelize.col('min_stock_level')
        }
      }
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};