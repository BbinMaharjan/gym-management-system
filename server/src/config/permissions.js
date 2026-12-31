const ALLOWED_ROLES = ['superadmin', 'admin', 'staff'];

const ALLOWED_PERMISSIONS = [
  'members:view',
  'members:create',
  'members:edit',
  'members:delete',
  'members:manage',
  'payments:view',
  'payments:manage',
  'attendance:view',
  'attendance:manage',
  'equipment:view',
  'equipment:create',
  'equipment:edit',
  'equipment:delete',
  'users:manage',
  'website:manage',
  'reports:view',
];

module.exports = { ALLOWED_ROLES, ALLOWED_PERMISSIONS };
