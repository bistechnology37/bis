'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/localization/i18n';
import { usePermissions } from '@/permissions/use_permissions';
import { AccessDeniedState } from '@/components/feedback/states';

// Inline gate: render children only when the session holds one of the keys.
// UX affordance only — never a security control.
export function PermissionGate({
  any_of,
  children,
  fallback = null,
}: {
  any_of: string[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can_any } = usePermissions();
  return can_any(any_of) ? <>{children}</> : <>{fallback}</>;
}

// Page-level guard: shows a full access-denied state when unauthorised.
export function RequirePermission({
  any_of,
  children,
}: {
  any_of: string[];
  children: ReactNode;
}) {
  const { can_any } = usePermissions();
  const { t } = useTranslation();
  if (!can_any(any_of)) {
    return (
      <div className="py-10">
        <AccessDeniedState title={t('state.access_denied')} description={t('state.access_denied_body')} />
      </div>
    );
  }
  return <>{children}</>;
}
