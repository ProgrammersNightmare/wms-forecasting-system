const { DataTypes } = require('sequelize');
const { masterSequelize } = require('../../config/database');

const Subscription = masterSequelize.define('Subscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tenantId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'tenant_id',
    references: {
      model: 'tenants',
      key: 'id'
    }
  },
  plan: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'past_due', 'trialing'),
    defaultValue: 'trialing'
  },
  currentPeriodStart: {
    type: DataTypes.DATE,
    field: 'current_period_start'
  },
  currentPeriodEnd: {
    type: DataTypes.DATE,
    field: 'current_period_end'
  },
  cancelAtPeriodEnd: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'cancel_at_period_end'
  }
}, {
  tableName: 'subscriptions',
  timestamps: true,
  underscored: true
});

module.exports = Subscription;