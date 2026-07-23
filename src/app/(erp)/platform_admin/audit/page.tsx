'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { Badge } from '@/components/ui/badge';
import { platform_service } from '@/services';
import { format_relative } from '@/localization/formatters';
import type { AuditEvent } from '@/types';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';

function humanize(value: string) {
  return value.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function AuditView() {
  const [rows, set_rows] = useState<AuditEvent[]>([]);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    platform_service.platform_audit({ page_size: 50 }).then((page) => {
      if (!is_active) return;
      set_rows(page.items);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  const columns: Column<AuditEvent>[] = [
    {
      key: 'action',
      header: 'Action',
      cell: (row) => <Badge tone="neutral">{humanize(row.action)}</Badge>,
    },
    {
      key: 'summary',
      header: 'Event',
      cell: (row) => <span className="font-medium text-fg">{row.summary}</span>,
    },
    { key: 'actor_name', header: 'Actor', cell: (row) => row.actor_name },
    { key: 'resource_label', header: 'Resource', cell: (row) => row.resource_label },
    {
      key: 'scope_level',
      header: 'Scope',
      cell: (row) => <Badge tone="info">{humanize(row.scope_level)}</Badge>,
    },
    {
      key: 'occurred_at',
      header: 'When',
      align: 'end',
      cell: (row) => <span className="text-fg-secondary">{format_relative(row.occurred_at)}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Platform audit"
        description="Append-only record of actions taken across the platform, newest first."
      />

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(r) => r.id}
        is_loading={is_loading}
        empty_title="No audit events"
        empty_description="Platform activity will be recorded here as it happens."
        caption="Platform audit events"
      />
    </div>
  );
}

export default function AuditPage() {
  return (
    <PlatformAdminGuard>
      <AuditView />
    </PlatformAdminGuard>
  );
}
