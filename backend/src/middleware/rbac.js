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

const checkPermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    const permissions = ROLE_PERMISSIONS[userRole] || [];
    
    if (!permissions.includes(permission)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.' 
      });
    }
    
    next();
  };
};

const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient role.' 
      });
    }
    next();
  };
};

module.exports = { checkPermission, checkRole, ROLE_PERMISSIONS };