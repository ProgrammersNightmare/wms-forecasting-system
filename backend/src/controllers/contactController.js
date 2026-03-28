const { ContactMessage, User } = require('../models');  // FIXED: Import directly

// Submit contact form (public)
exports.submitMessage = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage } = req.db;
    const { name, email, phone, subject, message } = req.body;

    // Basic validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const contactMessage = await ContactMessage.create({
      name,
      email,
      phone,
      subject,
      message,
      ip_address: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress
    });

    res.status(201).json({ 
      message: 'Thank you for your message. We will get back to you soon!',
      contactMessage 
    });
  } catch (error) {
    console.error('Submit contact message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all messages (Admin only)
exports.getAllMessages = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage, User } = req.db;
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status === 'unread') whereClause.is_read = false;
    if (status === 'replied') whereClause.replied = true;

    const { count, rows: messages } = await ContactMessage.findAndCountAll({
      where: whereClause,
      // FIXED: Remove include if associations don't exist, or add proper aliases
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      messages,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single message
exports.getMessage = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage, User } = req.db;
    const { id } = req.params;

    const message = await ContactMessage.findByPk(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Mark as read
exports.markAsRead = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage } = req.db;
    const { id } = req.params;
    const message = await ContactMessage.findByPk(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    await message.update({
      is_read: true,
      read_by: req.user.id,
      read_at: new Date()
    });

    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reply to message
exports.replyMessage = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage } = req.db;
    const { id } = req.params;
    const { reply_message } = req.body;

    const message = await ContactMessage.findByPk(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    await message.update({
      replied: true,
      reply_message,
      replied_by: req.user.id,
      replied_at: new Date()
    });

    res.json({ message: 'Reply sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    // FIXED: Removed const { ContactMessage } = req.db;
    const { id } = req.params;
    const message = await ContactMessage.findByPk(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    await message.destroy();
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};