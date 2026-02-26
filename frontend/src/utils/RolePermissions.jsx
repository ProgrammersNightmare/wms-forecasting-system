export const ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  STAFF: 'Staff',
}

export const PERMISSIONS = {
  ADD_INVENTORY: 'add_inventory',
  UPDATE_INVENTORY: 'update_inventory',
  DELETE_INVENTORY: 'delete_inventory',
  VIEW_INVENTORY: 'view_inventory',
  CREATE_TRANSACTION: 'create_transaction',
  VIEW_TRANSACTION: 'view_transaction',
  MANAGE_USERS: 'manage_users',
  VIEW_AUDIT_LOGS: 'view_audit_logs',
  VIEW_FORECAST: 'view_forecast',
  VIEW_REPORTS: 'view_reports',
}

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
  [ROLES.MANAGER]: [
    PERMISSIONS.ADD_INVENTORY,
    PERMISSIONS.UPDATE_INVENTORY,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.CREATE_TRANSACTION,
    PERMISSIONS.VIEW_TRANSACTION,
    PERMISSIONS.VIEW_FORECAST,
    PERMISSIONS.VIEW_REPORTS,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.CREATE_TRANSACTION,
    PERMISSIONS.VIEW_TRANSACTION,
  ],
}

export const hasPermission = (userRole, permission) => {
  const permissions = ROLE_PERMISSIONS[userRole] || []
  return permissions.includes(permission)
}

export const hasRole = (userRole, requiredRole) => {
  return userRole === requiredRole
}