const sequelize = require('../config/database');
const User = require('./User');
const Inventory = require('./Inventory');
const Transaction = require('./Transaction');
const AuditLog = require('./AuditLog');

// Define associations
User.hasMany(Transaction, { foreignKey: 'user_id' });
Transaction.belongsTo(User, { foreignKey: 'user_id' });

Inventory.hasMany(Transaction, { foreignKey: 'inventory_id' });
Transaction.belongsTo(Inventory, { foreignKey: 'inventory_id' });

User.hasMany(AuditLog, { foreignKey: 'user_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Inventory,
  Transaction,
  AuditLog
};