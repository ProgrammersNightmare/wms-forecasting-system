const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { Tenant, Subscription } = require('../models/master');
const { createTenantDatabase, masterSequelize } = require('../config/database');

// ==========================================
// PUBLIC ROUTES (No auth required)
// ==========================================

/**
 * @route   GET /api/platform/pricing
 * @desc    Get pricing plans
 */
router.get('/pricing', (req, res) => {
  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      period: 'month',
      features: ['Up to 100 inventory items', 'Basic forecasting', '1 user', 'Email support'],
      limits: { inventory: 100, users: 1, forecasts: 10 }
    },
    {
      id: 'basic',
      name: 'Basic',
      price: 29,
      period: 'month',
      features: ['Up to 1,000 inventory items', 'Advanced forecasting (ARIMA)', '5 users', 'Priority email support', 'CSV import/export'],
      limits: { inventory: 1000, users: 5, forecasts: 100 }
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 79,
      period: 'month',
      features: ['Up to 10,000 inventory items', 'Triple-ensemble forecasting', 'Unlimited users', 'Priority support', 'API access', 'Custom reports'],
      limits: { inventory: 10000, users: -1, forecasts: -1 }
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: null,
      period: 'month',
      features: ['Unlimited inventory items', 'Custom ML models', 'Unlimited users', 'Dedicated support', 'SLA guarantee', 'On-premise option'],
      limits: { inventory: -1, users: -1, forecasts: -1 }
    }
  ];

  res.json({ success: true, data: plans });
});

/**
 * @route   POST /api/platform/check-subdomain
 * @desc    Check if subdomain is available
 */
router.post('/check-subdomain', async (req, res) => {
  try {
    const { subdomain } = req.body;
    
    if (!subdomain || subdomain.length < 3) {
      return res.status(400).json({ success: false, message: 'Subdomain must be at least 3 characters' });
    }

    if (!/^[a-z0-9-]+$/.test(subdomain)) {
      return res.status(400).json({ success: false, message: 'Subdomain can only contain lowercase letters, numbers, and hyphens' });
    }

    const reserved = ['www', 'api', 'admin', 'platform', 'app', 'mail', 'ftp'];
    if (reserved.includes(subdomain)) {
      return res.status(400).json({ success: false, message: 'This subdomain is reserved' });
    }

    const existing = await Tenant.findOne({ where: { subdomain } });
    
    res.json({ success: true, available: !existing, subdomain });
  } catch (error) {
    console.error('Check subdomain error:', error);
    res.status(500).json({ success: false, message: 'Error checking subdomain availability' });
  }
});

/**
 * @route   POST /api/platform/tenants
 * @desc    Create new tenant (signup) and provision database
 */
router.post('/tenants', async (req, res) => {
  const transaction = await masterSequelize.transaction();
  
  try {
    const {
      subdomain,
      companyName,
      ownerName,
      ownerEmail,
      password,
      plan = 'free'
    } = req.body;

    if (!subdomain || !companyName || !ownerEmail || !password) {
      if (transaction) await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const existing = await Tenant.findOne({ where: { subdomain } });
    if (existing) {
      if (transaction) await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Subdomain is already taken' });
    }

    const databaseName = `wms_db_${subdomain.replace(/-/g, '_')}_${Date.now()}`;
    const tenantId = uuidv4();

    // 1. CREATE TENANT DATABASE
    await createTenantDatabase(databaseName);

    // 2. CREATE TENANT RECORD IN MASTER DB
    const trialDays = plan === 'free' ? 0 : 14;
    const trialEndsAt = trialDays > 0 ? new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000) : null;

    const tenant = await Tenant.create({
      id: tenantId,
      subdomain,
      databaseName,
      companyName,
      status: trialDays > 0 ? 'trial' : 'active',
      plan,
      trialEndsAt,
      ownerEmail,
      ownerName,
      settings: {
        companyName,
        timezone: 'UTC',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY'
      }
    }, { transaction });

    // 3. CREATE SUBSCRIPTION RECORD
    await Subscription.create({
      tenantId: tenant.id,
      plan,
      status: trialDays > 0 ? 'trialing' : 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: trialEndsAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }, { transaction });

    await transaction.commit();

    // 4. RUN MIGRATIONS & SEED ADMIN (Async)
    setImmediate(async () => {
      try {
        const { getTenantConnection, runTenantMigrations } = require('../config/database');
        const tenantDb = await getTenantConnection(databaseName);
        
        // Ensure migrations run to create the tables correctly
        await runTenantMigrations(tenantDb);
        
        // HASH PASSWORD before storing
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Create admin user in tenant database with hashed password
        await tenantDb.query(`
          INSERT INTO users (username, email, password, role, is_active, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        `, {
          replacements: [ownerName, ownerEmail, hashedPassword, 'Admin', true]
        });
        
        console.log(`✅ Tenant ${subdomain} setup completed with admin user`);
      } catch (setupError) {
        console.error(`❌ Error setting up tenant ${subdomain}:`, setupError);
      }
    });

    // 5. CONSTRUCT FULL REDIRECT URL WITH SUBDOMAIN
    const protocol = req.protocol;
    // For development: subdomain.localhost:5173
    // For production: subdomain.yourplatform.com
    const baseDomain = process.env.PLATFORM_DOMAIN || 'localhost:5173';
    
    // Remove port from baseDomain if it exists for proper subdomain construction
    const domainWithoutPort = baseDomain.replace(/:\d+$/, '');
    const port = baseDomain.match(/:(\d+)$/) ? baseDomain.match(/:(\d+)$/)[1] : '';
    
    // Construct tenant URL: subdomain.localhost:5173 or subdomain.yourplatform.com
    const tenantDomain = port ? `${subdomain}.${domainWithoutPort}:${port}` : `${subdomain}.${domainWithoutPort}`;
    const tenantUrl = `${protocol}://${tenantDomain}/login`;

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully',
      data: {
        tenant: {
          id: tenant.id,
          subdomain: tenant.subdomain,
          companyName: tenant.companyName,
          status: tenant.status,
          plan: tenant.plan,
          tenantDomain: tenantDomain, // e.g., "frank-corp.localhost:5173"
          loginUrl: tenantUrl // e.g., "http://frank-corp.localhost:5173/login"
        }
      }
    });

  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Create tenant error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating tenant',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/platform/admin/tenants
 * @desc    List all tenants (platform admin only)
 */
router.get('/admin/tenants', async (req, res) => {
  try {
    const tenants = await Tenant.findAll({
      include: [{ model: Subscription, as: 'subscription' }],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, count: tenants.length, data: tenants });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching tenants' });
  }
});

module.exports = router;