const { masterSequelize, getTenantConnection, defaultSequelize } = require('../config/database');
const { Tenant } = require('../models/master');
const { initializeModels } = require('../models');

/**
 * Tenant Middleware
 * Detects subdomain, looks up tenant, and attaches database connection + models to request
 */
const tenantMiddleware = async (req, res, next) => {
  try {
    let subdomain = null;
    let tenant = null;
    let dbConnection = null;

    // ==========================================
    // 1. EXTRACT SUBDOMAIN FROM HOSTNAME
    // ==========================================
    const host = req.headers.host || req.hostname;
    const platformDomain = process.env.PLATFORM_DOMAIN || 'localhost';
    
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      // Localhost development mode
      // Use query param ?tenant=demo or header or default to 'dev'
      subdomain = req.query.tenant || req.headers['x-tenant-subdomain'] || 'dev';
      console.log(`[Tenant Middleware] Localhost mode - using tenant: ${subdomain}`);
    } else {
      // Production: Extract subdomain from hostname
      // Format: tenant1.yourplatform.com
      const hostParts = host.split('.');
      if (hostParts.length > 2 && hostParts[0] !== 'www') {
        subdomain = hostParts[0];
      } else if (host === platformDomain) {
        // Main platform domain - no tenant context (platform admin)
        req.isPlatformAdmin = true;
        req.db = null;
        req.tenant = null;
        return next();
      }
    }

    // ==========================================
    // 2. LOOKUP TENANT IN MASTER DATABASE
    // ==========================================
    if (subdomain) {
      tenant = await Tenant.findOne({
        where: { 
          subdomain,
          status: ['active', 'trial'] // Only active or trial tenants
        }
      });

      if (!tenant) {
        console.log(`[Tenant Middleware] Tenant '${subdomain}' not found in database, using fallback`);
        // Continue to fallback - don't return error, just log it
      }

      // Check trial expiration
      if (tenant && tenant.status === 'trial' && tenant.trialEndsAt && new Date() > tenant.trialEndsAt) {
        return res.status(403).json({
          success: false,
          message: 'Trial period has expired. Please upgrade your plan.'
        });
      }
    }

    // ==========================================
    // 3. CONNECT TO TENANT DATABASE (or fallback)
    // ==========================================
    if (tenant) {
      dbConnection = await getTenantConnection(tenant.databaseName);
      
      // Initialize models with this tenant's database connection
      const tenantModels = initializeModels(dbConnection);
      
      req.db = {
        sequelize: dbConnection,
        Sequelize: require('sequelize'),
        ...tenantModels
      };
      
      req.tenant = tenant;
      
      console.log(`[Tenant Middleware] Tenant resolved: ${subdomain} -> ${tenant.databaseName}`);
    } else {
      // FALLBACK: Use default database (for development or when tenant not found)
      console.log(`[Tenant Middleware] Using fallback default database (wms_db)`);
      
      const defaultModels = initializeModels(defaultSequelize);
      
      req.db = {
        sequelize: defaultSequelize,
        Sequelize: require('sequelize'),
        ...defaultModels
      };
      
      req.tenant = { 
        id: 'dev', 
        subdomain: subdomain || 'dev', 
        databaseName: process.env.DB_NAME || 'wms_db',
        companyName: 'Development Tenant',
        status: 'active',
        plan: 'enterprise'
      };
      
      console.log(`[Tenant Middleware] Fallback initialized with ${Object.keys(defaultModels).length} models`);
    }

    next();
  } catch (error) {
    console.error('[Tenant Middleware] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error resolving tenant',
      error: error.message
    });
  }
};

/**
 * Platform Admin Middleware
 * For platform-level routes that don't need tenant context
 */
const platformAdminMiddleware = (req, res, next) => {
  if (!req.isPlatformAdmin && !req.headers['x-platform-admin-key']) {
    return res.status(403).json({
      success: false,
      message: 'Platform admin access required'
    });
  }
  next();
};

module.exports = {
  tenantMiddleware,
  platformAdminMiddleware
};