const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const { Tenant } = require('../models/master');
const { getTenantConnection } = require('../config/database');
const { initializeModels } = require('../models');

const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, subdomain } = req.body;
    
    let tenantSubdomain = subdomain;
    let dbConnection = null;
    let tenantModels = null;

    // If no subdomain provided, try to find tenant by email from master DB
    if (!tenantSubdomain) {
      console.log(`No subdomain provided, looking up tenant for email: ${email}`);
      
      // Find tenant by owner_email in master database
      const tenant = await Tenant.findOne({
        where: { ownerEmail: email }
      });

      if (tenant) {
        tenantSubdomain = tenant.subdomain;
        console.log(`Found tenant: ${tenantSubdomain}`);
      } else {
        // Fallback: try to use the subdomain from request headers or query
        tenantSubdomain = req.headers['x-tenant-subdomain'] || req.query.tenant || 'dev';
        console.log(`Using fallback tenant: ${tenantSubdomain}`);
      }
    }

    // Get tenant info from master DB
    const tenant = await Tenant.findOne({
      where: { 
        subdomain: tenantSubdomain,
        status: ['active', 'trial']
      }
    });

    if (!tenant) {
      return res.status(404).json({ 
        message: 'Tenant not found or inactive. Please check your workspace URL.' 
      });
    }

    // Connect to tenant-specific database
    dbConnection = await getTenantConnection(tenant.databaseName);
    tenantModels = initializeModels(dbConnection);

    const { User } = tenantModels;

    if (!User) {
      console.error('ERROR: User model not initialized');
      return res.status(500).json({ message: 'Database configuration error' });
    }

    // Find user in tenant database
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      console.log(`Login failed: User not found for email ${email} in tenant ${tenantSubdomain}`);
      return res.status(401).json({ 
        message: 'Invalid credentials. Please check your email and password.' 
      });
    }

    // Check password
    let isMatch = false;
    
    if (typeof user.comparePassword === 'function') {
      isMatch = await user.comparePassword(password);
    } else {
      isMatch = await bcrypt.compare(password, user.password);
    }
    
    if (!isMatch) {
      return res.status(401).json({ 
        message: 'Invalid credentials. Please check your email and password.' 
      });
    }

    if (!user.is_active) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    // Update last login
    user.last_login = new Date();
    await user.save();

    const token = generateToken(user);

    res.json({
      token,
      expiresIn: 86400,
      tenant: {
        subdomain: tenant.subdomain,
        companyName: tenant.companyName,
        databaseName: tenant.databaseName
      },
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        department: user.department,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
        department: req.user.department,
        phone: req.user.phone
      }
    });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password, role, department, phone } = req.body;
    const { User } = req.db;

    if (!User) {
      return res.status(500).json({ message: 'Database configuration error' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role: role || 'Staff',
      department: department || 'Warehouse',
      phone,
      is_active: true
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};