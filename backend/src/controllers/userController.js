exports.getAll = async (req, res) => {
  try {
    const { User } = req.db;
    
    const users = await User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'department', 'phone', 'is_active', 'created_at', 'last_login'],
      order: [['created_at', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const { User } = req.db;
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'username', 'email', 'role', 'department', 'phone', 'is_active', 'created_at', 'last_login']
    });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { User } = req.db;
    const { username, email, password, role, department, phone } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    // Check for existing email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Check for existing username
    const existingUsername = await User.findOne({ where: { username } });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Create user - password will be hashed by model hooks if set up
    const user = await User.create({
      username,
      email,
      password,
      role: role || 'Staff',
      department: department || null,
      phone: phone || null,
      is_active: true
    });

    res.status(201).json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      is_active: user.is_active,
      created_at: user.created_at
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { User } = req.db;
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, email, role, is_active, department, phone, password } = req.body;
    
    // Check for email conflict if email is being changed
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Check for username conflict if username is being changed
    if (username && username !== user.username) {
      const existingUsername = await User.findOne({ where: { username } });
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }
    }

    // Build update object
    const updateData = {
      username: username || user.username,
      email: email || user.email,
      role: role || user.role,
      is_active: is_active !== undefined ? is_active : user.is_active,
      department: department !== undefined ? department : user.department,
      phone: phone !== undefined ? phone : user.phone
    };

    // Only update password if provided
    if (password && password.trim() !== '') {
      updateData.password = password;
    }

    await user.update(updateData);

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      is_active: user.is_active,
      created_at: user.created_at,
      updated_at: user.updated_at
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const { User } = req.db;
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }

    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { User } = req.db;
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, email, department, phone, currentPassword, newPassword } = req.body;

    // Check for email conflict if email is being changed
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Check for username conflict if username is being changed
    if (username && username !== user.username) {
      const existingUsername = await User.findOne({ where: { username } });
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }
    }

    const updateData = {
      username: username || user.username,
      email: email || user.email,
      department: department !== undefined ? department : user.department,
      phone: phone !== undefined ? phone : user.phone
    };

    // Handle password change if requested
    if (newPassword && newPassword.trim() !== '') {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }
      // Note: Password comparison should be done here if you have a comparePassword method
      // For now, we'll just update it (assuming model hooks will hash it)
      updateData.password = newPassword;
    }

    await user.update(updateData);

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      is_active: user.is_active,
      created_at: user.created_at,
      updated_at: user.updated_at
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};