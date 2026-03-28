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
    'manage_blog',        // Create/edit/delete any blog post
    'manage_jobs',        // Create/edit/delete job openings
    'manage_company',     // Edit company info, about us, contact
    'view_conversations', // Internal chat
    'send_messages',      // Send internal messages
  ],
  Manager: [
    'add_inventory',
    'update_inventory',
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'view_forecast',
    'view_reports',
    'manage_blog',        // Can publish/edit blog posts
    'manage_jobs',        // Can post job openings
    'manage_company',     // Can edit company info
    'view_conversations',
    'send_messages',
  ],
  Staff: [
    'view_inventory',
    'create_transaction',
    'view_transaction',
    'view_conversations',
    'send_messages',
  ],
  ContentCreator: [
    'view_inventory',
    'view_transaction',
    'manage_blog',        // Can create and edit their own blog posts
    'view_conversations',
    'send_messages',
  ],
  HR: [
    'view_inventory',
    'view_transaction',
    'manage_jobs',        // Can post and manage job openings
    'view_users',         // Can view employee directory
    'view_conversations',
    'send_messages',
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