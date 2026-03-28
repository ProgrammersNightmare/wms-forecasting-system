const { Op } = require('sequelize');
const { AuditLog, User } = require('../models');

exports.getLogs = async (req, res) => {
  try {
    const { user, action, start_date, end_date, page = 1, limit = 100 } = req.query;
    
    const whereClause = {};
    
    if (action) {
      whereClause.action = { [Op.like]: `%${action}%` };
    }
    
    if (start_date && end_date) {
      whereClause.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: logs } = await AuditLog.findAndCountAll({
      where: whereClause,
      include: [{
        model: User,
        as: 'User',  // FIXED: Added alias to match the association in models/index.js
        attributes: ['username', 'role'],
        where: user ? { username: { [Op.like]: `%${user}%` } } : undefined,
        required: !!user
      }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formatted = logs.map(log => ({
      id: log.id,
      user_name: log.User?.username || 'System',
      user_role: log.User?.role || 'N/A',
      action: log.action,
      entity_type: log.entity_type,
      entity_id: log.entity_id,
      details: log.details,
      ip_address: log.ip_address,
      created_at: log.created_at
    }));

    res.json({
      logs: formatted,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};