import type { BaseRecord, UuidLike } from './common';
import type { HierarchyLevel } from './enterprise';
import type { PermissionAction } from './identity';

// ============================================================
// Platform-level + cross-cutting models: audit, notifications,
// the active business context, tenants and the mock session.
// ============================================================

export interface AuditEvent extends BaseRecord {
  reference: string;
  actor_person_id: UuidLike | null;
  actor_name: string;
  action: PermissionAction | 'login' | 'logout' | 'invite' | 'assign_role';
  resource_type: string;
  resource_id: UuidLike;
  resource_label: string;
  scope_level: HierarchyLevel;
  scope_id: UuidLike;
  summary: string;
  occurred_at: string;
}

export interface Notification extends BaseRecord {
  title: string;
  body: string;
  kind: 'info' | 'success' | 'warning' | 'danger';
  is_read: boolean;
  href: string | null;
}

// The frontend's convenience view of the currently-scoped context.
// The backend MUST derive and validate real scope from the session —
// this is presentation only.
export interface BusinessContext {
  organization_id: UuidLike;
  organization_name: string;
  company_id: UuidLike | null;
  company_name: string | null;
  branch_id: UuidLike | null;
  branch_name: string | null;
  department_id: UuidLike | null;
  department_name: string | null;
  level: HierarchyLevel;
  currency: string;
  timezone: string;
  direction: 'ltr' | 'rtl';
}

export interface Tenant extends BaseRecord {
  code: string;
  organization_id: UuidLike;
  organization_name: string;
  package_name: string;
  tenant_status: 'provisioning' | 'active' | 'suspended' | 'closed';
  region: string;
  seats_used: number;
  seats_total: number;
  company_count: number;
  activated_at: string | null;
}

// ---------- Session (mock authenticated user) ----------
export interface SessionUser {
  person_id: UuidLike;
  account_id: UuidLike;
  display_name: string;
  email: string;
  avatar_url: string | null;
  preferred_language: string;
  is_platform_admin: boolean;
}

export interface Session {
  user: SessionUser;
  // All permission keys granted in the active context (flattened for the UI).
  permission_keys: string[];
  // Contexts this user is allowed to switch between.
  available_contexts: BusinessContext[];
  active_context: BusinessContext;
  primary_role_name: string;
  issued_at: string;
}
