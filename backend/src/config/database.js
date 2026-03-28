const { Sequelize } = require('sequelize');
require('dotenv').config();

// Helper to define common Sequelize options to avoid repetition
const getSequelizeOptions = (isTenant = false) => ({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: isTenant ? 10 : 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// ==========================================
// MASTER DATABASE CONNECTION (for tenant lookup)
// ==========================================
const masterSequelize = new Sequelize(
  process.env.MASTER_DB_NAME || 'wms_platform_master',
  process.env.MASTER_DB_USER || 'root',
  process.env.MASTER_DB_PASSWORD || '',
  {
    ...getSequelizeOptions(),
    host: process.env.MASTER_DB_HOST || 'localhost'
  }
);

// ==========================================
// TENANT DATABASE CONNECTIONS CACHE
// ==========================================
const tenantConnections = new Map();

// Default/Fallback database (for development/single-tenant mode)
// NOTE: Ensure DB_PASSWORD in .env is NOT empty if your MySQL root has a password
const defaultSequelize = new Sequelize(
  process.env.DB_NAME || 'wms_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  getSequelizeOptions()
);

// ==========================================
// GET OR CREATE TENANT CONNECTION
// ==========================================
const getTenantConnection = async (databaseName) => {
  // Return cached connection if exists
  if (tenantConnections.has(databaseName)) {
    return tenantConnections.get(databaseName);
  }

  // Create new connection using template options
  const tenantSequelize = new Sequelize(
    databaseName,
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    getSequelizeOptions(true)
  );

  // Test connection
  try {
    await tenantSequelize.authenticate();
    console.log(`Connected to tenant database: ${databaseName}`);
    tenantConnections.set(databaseName, tenantSequelize);
    return tenantSequelize;
  } catch (error) {
    console.error(`Unable to connect to tenant database ${databaseName}:`, error);
    throw error;
  }
};

// ==========================================
// TEST CONNECTIONS
// ==========================================
const testConnection = async () => {
  try {
    // Test master DB
    await masterSequelize.authenticate();
    console.log('Master database connected successfully.');
    
    // Test default DB (for dev mode)
    // If this fails with 'Access denied (using password: NO)', check your .env
    await defaultSequelize.authenticate();
    console.log('Default database connected successfully.');
  } catch (error) {
    console.error('Database connection error details:', error.message);
    throw error;
  }
};

// ==========================================
// CREATE TENANT DATABASE
// ==========================================
const createTenantDatabase = async (databaseName) => {
  try {
    // Create database using master connection (has CREATE privileges)
    await masterSequelize.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
    console.log(`Database created: ${databaseName}`);
    return true;
  } catch (error) {
    console.error(`Error creating database ${databaseName}:`, error);
    throw error;
  }
};

// ==========================================
// RUN MIGRATIONS ON TENANT DB
// ==========================================
const runTenantMigrations = async (sequelize) => {
  const { initializeModels } = require('../models');
  const models = initializeModels(sequelize);
  
  // Sync all models
  await sequelize.sync({ alter: true });
  console.log('Tenant database migrations completed');
  return models;
};

module.exports = {
  masterSequelize,
  defaultSequelize,
  getTenantConnection,
  createTenantDatabase,
  runTenantMigrations,
  testConnection
};