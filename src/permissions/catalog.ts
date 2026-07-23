import type { Permission, PermissionAction } from '@/types';

// ============================================================
// Permission catalogue. Keys follow module.resource.action.
// This is the single source of truth for what actions exist. Frontend
// checks are for UX only — the backend MUST enforce these server-side.
// ============================================================

interface ResourceDef {
  module: string;
  resource: string;
  actions: PermissionAction[];
  sensitive_actions?: PermissionAction[];
}

const RESOURCE_DEFS: ResourceDef[] = [
  { module: 'enterprise', resource: 'organization', actions: ['view', 'update', 'configure'] },
  { module: 'enterprise', resource: 'companies', actions: ['view', 'create', 'update', 'archive', 'restore', 'export'] },
  { module: 'enterprise', resource: 'branches', actions: ['view', 'create', 'update', 'archive', 'restore'] },
  { module: 'enterprise', resource: 'departments', actions: ['view', 'create', 'update', 'archive', 'restore'] },
  { module: 'access', resource: 'people', actions: ['view', 'create', 'update', 'archive', 'export'], sensitive_actions: ['export'] },
  { module: 'access', resource: 'user_accounts', actions: ['view', 'update', 'manage_access'], sensitive_actions: ['manage_access'] },
  { module: 'access', resource: 'memberships', actions: ['view', 'create', 'assign', 'archive'] },
  { module: 'access', resource: 'invitations', actions: ['view', 'create', 'reject'] },
  { module: 'access', resource: 'roles', actions: ['view', 'create', 'update', 'archive', 'assign', 'configure'], sensitive_actions: ['configure', 'assign'] },
  { module: 'access', resource: 'permission_groups', actions: ['view', 'create', 'update', 'configure'] },
  { module: 'access', resource: 'access_reviews', actions: ['view', 'approve', 'reject'] },
  { module: 'subscription', resource: 'subscription', actions: ['view', 'configure'] },
  { module: 'subscription', resource: 'licenses', actions: ['view', 'assign'] },
  { module: 'subscription', resource: 'usage', actions: ['view'] },
  { module: 'subscription', resource: 'billing', actions: ['view', 'export'], sensitive_actions: ['export'] },
  { module: 'settings', resource: 'organization', actions: ['view', 'update', 'configure'] },
  { module: 'settings', resource: 'company', actions: ['view', 'update', 'configure'] },
  { module: 'settings', resource: 'localization', actions: ['view', 'configure'] },
  { module: 'settings', resource: 'security', actions: ['view', 'configure'], sensitive_actions: ['configure'] },
  { module: 'audit', resource: 'events', actions: ['view', 'view_audit', 'export'], sensitive_actions: ['export', 'view_audit'] },
  { module: 'platform', resource: 'tenants', actions: ['view', 'configure'] },
  { module: 'platform', resource: 'packages', actions: ['view', 'create', 'update', 'configure'] },
  { module: 'platform', resource: 'subscriptions', actions: ['view'] },
  { module: 'platform', resource: 'audit', actions: ['view', 'view_audit'] },
];

export const ALL_PERMISSIONS: Permission[] = RESOURCE_DEFS.flatMap((def) =>
  def.actions.map((action) => ({
    key: `${def.module}.${def.resource}.${action}`,
    module: def.module,
    resource: def.resource,
    action,
    description: `${action} ${def.resource.replace(/_/g, ' ')}`,
    is_sensitive: def.sensitive_actions?.includes(action) ?? false,
  })),
);

export const ALL_PERMISSION_KEYS: string[] = ALL_PERMISSIONS.map((p) => p.key);

function keys_for_module(module: string): string[] {
  return ALL_PERMISSIONS.filter((p) => p.module === module).map((p) => p.key);
}

function view_only(): string[] {
  return ALL_PERMISSIONS.filter((p) => p.action === 'view').map((p) => p.key);
}

// ---------- Default role -> permission mappings ----------
export const ROLE_PERMISSION_SETS: Record<string, string[]> = {
  platform_administrator: keys_for_module('platform'),
  organization_owner: ALL_PERMISSION_KEYS.filter((k) => !k.startsWith('platform.')),
  organization_administrator: [
    ...keys_for_module('enterprise'),
    ...keys_for_module('access'),
    ...keys_for_module('settings'),
    'subscription.subscription.view',
    'subscription.licenses.view',
    'subscription.licenses.assign',
    'audit.events.view',
  ],
  company_manager: [
    'enterprise.organization.view',
    ...keys_for_module('enterprise').filter((k) => !k.includes('.organization.')),
    'access.people.view',
    'access.people.create',
    'access.people.update',
    'access.memberships.view',
    'access.memberships.assign',
    'access.invitations.view',
    'access.invitations.create',
    'access.roles.view',
    'access.roles.assign',
    'settings.company.view',
    'settings.company.update',
    'settings.localization.view',
    'subscription.licenses.view',
    'subscription.licenses.assign',
  ],
  branch_manager: [
    'enterprise.organization.view',
    'enterprise.companies.view',
    'enterprise.branches.view',
    'enterprise.branches.update',
    'enterprise.departments.view',
    'enterprise.departments.create',
    'enterprise.departments.update',
    'access.people.view',
    'access.memberships.view',
    'access.invitations.view',
    'access.invitations.create',
  ],
  department_manager: [
    'enterprise.organization.view',
    'enterprise.companies.view',
    'enterprise.branches.view',
    'enterprise.departments.view',
    'access.people.view',
    'access.memberships.view',
  ],
  standard_member: [
    'enterprise.organization.view',
    'enterprise.companies.view',
    'enterprise.branches.view',
    'enterprise.departments.view',
    'access.people.view',
  ],
  auditor: [...view_only(), 'audit.events.view', 'audit.events.view_audit'],
  external_user: ['enterprise.organization.view', 'access.people.view'],
};

export function get_role_permissions(role_code: string): string[] {
  return ROLE_PERMISSION_SETS[role_code] ?? [];
}
