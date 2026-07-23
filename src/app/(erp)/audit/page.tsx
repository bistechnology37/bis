'use client';

import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { SearchField } from '@/components/data/search_field';
import { Pagination } from '@/components/data/pagination';
import { RequirePermission } from '@/components/access/guards';
import { audit_service } from '@/services';
import { format_relative, format_datetime } from '@/localization/formatters';
import type { AuditEvent } from '@/types';
import {
  AuditActionBadge,
  audit_action_dot_class,
  ScopeBadge,
  scope_label,
} from '@/features/people/access_shared';

const PAGE_SIZE = 15;

function AuditTrail() {
  const [events, set_events] = useState<AuditEvent[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [search, set_search] = useState('');
  const [page, set_page] = useState(1);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    audit_service
      .list({ page_size: 500, sort_by: 'occurred_at', sort_dir: 'desc' })
      .then((result) => is_active && set_events(result.items))
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return events;
    return events.filter(
      (event) =>
        event.summary.toLowerCase().includes(term) ||
        event.actor_name.toLowerCase().includes(term) ||
        event.resource_label.toLowerCase().includes(term) ||
        event.action.toLowerCase().includes(term),
    );
  }, [events, search]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const columns: Column<AuditEvent>[] = useMemo(
    () => [
      {
        key: 'action',
        header: 'Action',
        cell: (row) => (
          <span className="inline-flex items-center gap-2">
            <span className={`size-2 shrink-0 rounded-full ${audit_action_dot_class(row.action)}`} aria-hidden />
            <AuditActionBadge action={row.action} />
          </span>
        ),
      },
      {
        key: 'summary',
        header: 'Event',
        cell: (row) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">{row.summary}</p>
            <p className="truncate text-xs text-fg-tertiary">{row.resource_label}</p>
          </div>
        ),
      },
      {
        key: 'actor',
        header: 'Actor',
        cell: (row) => <span className="text-fg-secondary">{row.actor_name}</span>,
      },
      {
        key: 'scope',
        header: 'Scope',
        cell: (row) => (
          <div className="flex flex-col gap-0.5">
            <ScopeBadge level={row.scope_level} />
            <span className="text-xs text-fg-tertiary">{scope_label(row.scope_level, row.scope_id)}</span>
          </div>
        ),
      },
      {
        key: 'when',
        header: 'When',
        align: 'end',
        cell: (row) => (
          <span className="whitespace-nowrap text-fg-secondary" title={format_datetime(row.occurred_at)}>
            {format_relative(row.occurred_at)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Audit trail"
        description="An append-only record of who did what, where and when across the organization."
      />

      <SearchField
        value={search}
        onChange={(value) => {
          set_page(1);
          set_search(value);
        }}
        placeholder="Search by event, actor or resource…"
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        rows={paged}
        get_row_key={(row) => row.id}
        is_loading={is_loading}
        empty_title={is_error ? 'Could not load audit trail' : 'No audit events'}
        empty_description={
          is_error
            ? 'Something went wrong while loading the audit trail. Please try again.'
            : search
              ? 'No events match your search.'
              : 'Actions taken across the organization will be recorded here.'
        }
      />

      {!is_loading && filtered.length > 0 ? (
        <Pagination page={page} page_size={PAGE_SIZE} total={filtered.length} onPageChange={set_page} />
      ) : null}
    </div>
  );
}

export default function AuditPage() {
  return (
    <RequirePermission any_of={['audit.events.view']}>
      <AuditTrail />
    </RequirePermission>
  );
}
