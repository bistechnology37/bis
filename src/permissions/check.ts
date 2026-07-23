import type { PermissionAction, Session } from '@/types';

// Frontend permission helpers. NOTE: these gate UX affordances only.
// They are NOT a security boundary — the backend is the authority.

export function has_permission(permission_keys: string[], key: string): boolean {
  return permission_keys.includes(key);
}

export function has_any_permission(permission_keys: string[], keys: string[]): boolean {
  return keys.some((k) => permission_keys.includes(k));
}

export function can(
  permission_keys: string[],
  module: string,
  resource: string,
  action: PermissionAction,
): boolean {
  return permission_keys.includes(`${module}.${resource}.${action}`);
}

// Resolve the effective permission keys for the active session context.
export function session_can(session: Session | null, key: string): boolean {
  if (!session) return false;
  if (session.user.is_platform_admin && key.startsWith('platform.')) return true;
  return session.permission_keys.includes(key);
}
