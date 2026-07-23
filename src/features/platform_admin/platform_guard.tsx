'use client';

import type { ReactNode } from 'react';
import { use_permissions } from '@/permissions/use_permissions';
import { AccessDeniedState } from '@/components/feedback/states';

// Page-body guard for the platform-administration surface. These pages are
// visible only to the platform administrator (UX gating, never a security
// boundary). When the active demo user is not a platform admin we render an
// AccessDeniedState pointing at the correct demo persona.
export function PlatformAdminGuard({ children }: { children: ReactNode }) {
  const { session } = use_permissions();

  if (!session?.user.is_platform_admin) {
    return (
      <AccessDeniedState
        title="Platform administration only"
        description="These pages are restricted to the Platform Administrator. Switch to the Sara Malik (Platform Administrator) demo user to view them."
      />
    );
  }

  return <>{children}</>;
}
