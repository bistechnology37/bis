'use client';

import { useEffect, useMemo, useState } from 'react';
import { KeyRound, ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Drawer } from '@/components/ui/drawer';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { permission_service } from '@/services';
import type { Permission, PermissionGroup } from '@/types';

function group_keys_by_module(keys: string[], catalog: Map<string, Permission>) {
  const grouped: Record<string, { key: string; permission?: Permission }[]> = {};
  for (const key of keys) {
    const module_key = key.split('.')[0] ?? 'other';
    (grouped[module_key] ??= []).push({ key, permission: catalog.get(key) });
  }
  return grouped;
}

function PermissionGroupsList() {
  const [groups, set_groups] = useState<PermissionGroup[]>([]);
  const [catalog, set_catalog] = useState<Map<string, Permission>>(new Map());
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [active, set_active] = useState<PermissionGroup | null>(null);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([permission_service.list_groups({ page_size: 100 }), permission_service.all_permissions()])
      .then(([group_page, permissions]) => {
        if (!is_active) return;
        set_groups(group_page.items);
        set_catalog(new Map(permissions.map((permission) => [permission.key, permission])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  const grouped_active = useMemo(
    () => (active ? group_keys_by_module(active.permission_keys, catalog) : {}),
    [active, catalog],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Permission groups"
        description="Reusable bundles of permissions that make roles easier to compose and reason about."
      />

      {is_loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : is_error ? (
        <ErrorState title="Could not load permission groups" description="Something went wrong. Please try again." />
      ) : groups.length === 0 ? (
        <EmptyState title="No permission groups" description="Permission groups will appear here once they are defined." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <button key={group.id} type="button" onClick={() => set_active(group)} className="text-start">
              <Card className="h-full transition-colors hover:bg-surface-hover">
                <CardContent className="flex h-full flex-col gap-3 py-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand-text">
                      <KeyRound className="size-4.5" aria-hidden />
                    </span>
                    {group.is_system ? <Badge tone="brand">System</Badge> : <Badge tone="accent">Custom</Badge>}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-fg">{group.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-fg-secondary">{group.description}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between text-sm text-fg-tertiary">
                    <span className="tabular-nums">{group.permission_keys.length} permissions</span>
                    <ChevronRight className="rtl-flip size-4" aria-hidden />
                  </div>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(active)}
        onOpenChange={(next) => !next && set_active(null)}
        title={active?.name ?? 'Permission group'}
        description={active?.description}
      >
        {active ? (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{active.permission_keys.length} permissions</Badge>
              {active.is_system ? <Badge tone="brand">System</Badge> : <Badge tone="accent">Custom</Badge>}
            </div>
            {Object.keys(grouped_active)
              .sort()
              .map((module) => (
                <div key={module} className="flex flex-col gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-fg-tertiary">{module}</p>
                  <ul className="flex flex-col gap-1.5">
                    {grouped_active[module].map(({ key, permission }) => (
                      <li key={key} className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-fg">
                          <span className="capitalize">{permission?.action.replace(/_/g, ' ') ?? key}</span>{' '}
                          <span className="text-fg-tertiary">{permission?.resource.replace(/_/g, ' ') ?? ''}</span>
                        </span>
                        {permission?.is_sensitive ? <Badge tone="warning">Sensitive</Badge> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}

export default function PermissionGroupsPage() {
  return (
    <RequirePermission any_of={['access.permission_groups.view']}>
      <PermissionGroupsList />
    </RequirePermission>
  );
}
