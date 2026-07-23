'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { Badge } from '@/components/ui/badge';
import { RequirePermission } from '@/components/access/guards';
import { role_service } from '@/services';
import type { Role } from '@/types';
import { SCOPE_META } from '@/features/people/access_shared';

function RolesDirectory() {
  const router = useRouter();
  const [rows, set_rows] = useState<Role[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    role_service
      .list({ page_size: 50 })
      .then((result) => is_active && set_rows(result.items))
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  const columns: Column<Role>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Role',
        cell: (row) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">{row.name}</p>
            <p className="truncate text-xs text-fg-tertiary" data-ltr-field>
              {row.code}
            </p>
          </div>
        ),
      },
      {
        key: 'scope',
        header: 'Scope',
        cell: (row) => <Badge tone="neutral">{SCOPE_META[row.scope_level].label}</Badge>,
      },
      {
        key: 'members',
        header: 'Members',
        cell: (row) => <span className="tabular-nums text-fg-secondary">{row.member_count}</span>,
      },
      {
        key: 'permissions',
        header: 'Permissions',
        cell: (row) => <span className="tabular-nums text-fg-secondary">{row.permission_keys.length}</span>,
      },
      {
        key: 'kind',
        header: 'Kind',
        align: 'end',
        cell: (row) =>
          row.is_custom ? <Badge tone="accent">Custom</Badge> : <Badge tone="brand">System</Badge>,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Roles"
        description="Roles bundle permissions and are assigned to members within a scope. System roles are built in; custom roles are yours to define."
      />

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(row) => row.id}
        is_loading={is_loading}
        onRowClick={(row) => router.push(`/roles/${row.id}`)}
        empty_title={is_error ? 'Could not load roles' : 'No roles'}
        empty_description={
          is_error
            ? 'Something went wrong while loading roles. Please try again.'
            : 'Roles will appear here once they are defined.'
        }
      />
    </div>
  );
}

export default function RolesPage() {
  return (
    <RequirePermission any_of={['access.roles.view']}>
      <RolesDirectory />
    </RequirePermission>
  );
}
