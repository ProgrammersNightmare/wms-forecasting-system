const { AuditLog, User } = require('../models');
const { Op } = require('sequelize');

exports.getLogs = async (req, res) => {
  try {
    const { user, action, start_date, end_date } = req.query;
    
    const whereClause = {};
    
    if (action) {
      whereClause.action = { [Op.like]: `%${action}%` };
    }
    
    if (start_date && end_date) {
      whereClause.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    const logs = await AuditLog.findAll({
      where: whereClause,
      include: [{
        model: User,
        attributes: ['username'],
        where: user ? { username: { [Op.like]: `%${user}%` } } : undefined,
        required: !!user
      }],
      order: [['created_at', 'DESC']],
      limit: 100
    });

    const formatted = logs.map(log => ({
      id: log.id,
      user_name: log.User?.username || 'System',
      action: log.action,
      entity_type: log.entity_type,
      entity_id: log.entity_id,
      details: log.details,
      ip_address: log.ip_address,
      created_at: log.created_at
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};