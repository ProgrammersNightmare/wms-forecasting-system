const { Op } = require('sequelize');
const { Conversation, User } = require('../models');  // FIXED: Import directly

exports.getConversations = async (req, res) => {
  try {
    // FIXED: Removed const { Conversation, User } = req.db;
    const { room = 'general', page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = { room };

    if (room === 'private') {
      whereClause = {
        [Op.or]: [
          { sender_id: req.user.id },
          { receiver_id: req.user.id }
        ],
        room: 'private'
      };
    }

    const { count, rows: messages } = await Conversation.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'Sender',  // FIXED: Match the alias in models/index.js
          attributes: ['id', 'username', 'role']
        },
        {
          model: User,
          as: 'Receiver',  // FIXED: Match the alias in models/index.js
          attributes: ['id', 'username', 'role']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      messages: messages.reverse(),
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    // FIXED: Removed const { Conversation, User } = req.db;
    const { message, receiver_id, room = 'general', message_type = 'text', file_url } = req.body;

    const allowedRooms = ['general', 'staff', 'managers', 'admin', 'private'];
    if (!allowedRooms.includes(room)) {
      return res.status(403).json({ message: 'Invalid room' });
    }

    if (room === 'managers' && !['Admin', 'Manager'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Managers room is for Managers and Admin only' });
    }

    if (room === 'admin' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Admin room is for Admin only' });
    }

    const newMessage = await Conversation.create({
      sender_id: req.user.id,
      receiver_id: room === 'private' ? receiver_id : null,
      message,
      room,
      message_type,
      file_url
    });

    const messageWithSender = await Conversation.findByPk(newMessage.id, {
      include: [
        {
          model: User,
          as: 'Sender',  // FIXED: Match the alias
          attributes: ['id', 'username', 'role']
        }
      ]
    });

    res.status(201).json(messageWithSender);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    // FIXED: Removed const { Conversation } = req.db;
    const { sender_id } = req.body;

    await Conversation.update(
      { is_read: true, read_at: new Date() },
      {
        where: {
          sender_id,
          receiver_id: req.user.id,
          is_read: false
        }
      }
    );

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    // FIXED: Removed const { Conversation } = req.db;
    
    const count = await Conversation.count({
      where: {
        receiver_id: req.user.id,
        is_read: false
      }
    });

    res.json({ count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getRooms = async (req, res) => {
  try {
    const rooms = [
      { id: 'general', name: 'General', description: 'All staff conversation' }
    ];

    if (['Admin', 'Manager', 'Staff', 'ContentCreator', 'HR'].includes(req.user.role)) {
      rooms.push({ id: 'staff', name: 'Staff', description: 'Staff only' });
    }

    if (['Admin', 'Manager'].includes(req.user.role)) {
      rooms.push({ id: 'managers', name: 'Managers', description: 'Managers and Admin' });
    }

    if (req.user.role === 'Admin') {
      rooms.push({ id: 'admin', name: 'Admin', description: 'Admin only' });
    }

    res.json(rooms);
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    // FIXED: Removed const { User } = req.db;
    
    const users = await User.findAll({
      where: {
        id: { [Op.ne]: req.user.id },
        is_active: true
      },
      attributes: ['id', 'username', 'role', 'department'],
      order: [['username', 'ASC']]
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add missing function referenced in routes
exports.getPrivateConversations = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows: messages } = await Conversation.findAndCountAll({
      where: {
        [Op.or]: [
          { sender_id: req.user.id },
          { receiver_id: req.user.id }
        ],
        room: 'private'
      },
      include: [
        {
          model: User,
          as: 'Sender',
          attributes: ['id', 'username', 'role']
        },
        {
          model: User,
          as: 'Receiver',
          attributes: ['id', 'username', 'role']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      messages: messages.reverse(),
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get private conversations error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};