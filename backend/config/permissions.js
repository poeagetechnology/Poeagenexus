// What each admin role may do. Routes ask for a permission, never for a role.
const all = [
  'dashboard:read',
  'employers:read', 'employers:write',
  'candidates:read', 'candidates:write', 'resumes:read',
  'hr:read', 'hr:write',
  'contact:read', 'contact:write',
  'jobs:read', 'jobs:write',
  'blog:read', 'blog:write',
  'subscribers:read',
  'users:manage',
  'records:delete',
];

export const rolePermissions = {
  SUPER_ADMIN: all,
  RECRUITER: [
    'dashboard:read', 'employers:read', 'employers:write', 'candidates:read', 'candidates:write',
    'resumes:read', 'jobs:read', 'jobs:write', 'contact:read', 'contact:write',
  ],
  HR_MANAGER: ['dashboard:read', 'hr:read', 'hr:write', 'contact:read', 'contact:write'],
  EDITOR: ['blog:read', 'blog:write', 'subscribers:read'],
};

export const can = (role, permission) => rolePermissions[role]?.includes(permission) ?? false;
