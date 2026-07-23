'use client';

import { useCallback } from 'react';
import { use_session_store } from '@/state/session_store';
import { session_can } from './check';

// Hook exposing permission checks for the active session context.
// UX gating only — never a security boundary.
export function use_permissions() {
  const session = use_session_store((s) => s.session);

  const can = useCallback((key: string) => session_can(session, key), [session]);
  const can_any = useCallback(
    (keys: string[]) => keys.some((k) => session_can(session, k)),
    [session],
  );

  return { session, can, can_any, permission_keys: session?.permission_keys ?? [] };
}

// Actor descriptor passed to mutating services for audit attribution.
export function use_actor() {
  const session = use_session_store((s) => s.session);
  return {
    person_id: session?.user.person_id ?? 'anonymous',
    name: session?.user.display_name ?? 'Unknown',
    organization_id: session?.active_context.organization_id ?? '',
  };
}
