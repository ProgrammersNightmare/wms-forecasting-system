const { DataTypes } = require('sequelize');
const { masterSequelize } = require('../../config/database');

const Tenant = masterSequelize.define('Tenant', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  subdomain: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      is: /^[a-z0-9-]+$/, // lowercase alphanumeric and hyphens only
      len: [3, 100]
    }
  },
  databaseName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'database_name'
  },
  companyName: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'company_name'
  },
  status: {
    type: DataTypes.ENUM('trial', 'active', 'suspended', 'cancelled'),
    defaultValue: 'trial'
  },
  plan: {
    type: DataTypes.ENUM('free', 'basic', 'professional', 'enterprise'),
    defaultValue: 'free'
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  trialEndsAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'trial_ends_at'
  },
  ownerEmail: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'owner_email'
  },
  ownerName: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'owner_name'
  }
}, {
  tableName: 'tenants',
  timestamps: true,
  underscored: true
});

module.exports = Tenant;