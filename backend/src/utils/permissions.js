const ROLE_PERMISSIONS = {
  Admin: [
    'add_inventory',
    'update_inventory',
    'delete_inventory',
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'manage_users',
    'view_audit_logs',
    'view_forecast',
    'view_reports',
  ],
  Manager: [
    'add_inventory',
    'update_inventory',
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'view_forecast',
    'view_reports',
  ],
  Staff: [
    'view_inventory',
    'create_transaction',
    'view_transaction',
  ],
};

module.exports = { ROLE_PERMISSIONS };