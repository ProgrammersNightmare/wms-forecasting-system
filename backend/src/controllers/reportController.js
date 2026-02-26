const { Inventory, Transaction, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getInventoryReport = async (req, res) => {
  try {
    const stats = await Inventory.findAll({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_items'],
        [sequelize.fn('SUM', sequelize.col('quantity')), 'total_units'],
        [sequelize.fn('SUM', sequelize.literal('quantity * unit_price')), 'total_value']
      ],
      where: { is_active: true }
    });

    const lowStock = await Inventory.count({
      where: {
        is_active: true,
        quantity: {
          [Op.lte]: sequelize.col('min_stock_level')
        }
      }
    });

    res.json({
      summary: stats[0],
      low_stock_count: lowStock,
      generated_at: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTransactionReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    const whereClause = {};
    if (start_date && end_date) {
      whereClause.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    const stats = await Transaction.findAll({
      where: whereClause,
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('quantity')), 'total_quantity']
      ],
      group: ['type']
    });

    res.json({
      breakdown: stats,
      generated_at: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};