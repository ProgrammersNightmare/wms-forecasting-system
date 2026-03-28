const Tenant = require('./Tenant');
const Subscription = require('./Subscription');

// Define relationships
Tenant.hasOne(Subscription, { foreignKey: 'tenant_id', as: 'subscription' });
Subscription.belongsTo(Tenant, { foreignKey: 'tenant_id', as: 'tenant' });

module.exports = {
  Tenant,
  Subscription
};