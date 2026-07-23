'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { SearchField } from '@/components/data/search_field';
import { Pagination } from '@/components/data/pagination';
import { Avatar } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/status_badge';
import { RequirePermission } from '@/components/access/guards';
import { people_service } from '@/services';
import { find_country } from '@/config/reference_data';
import type { Person } from '@/types';
import { PersonTypeBadge } from '@/features/people/access_shared';

function PeopleDirectory() {
  const router = useRouter();
  const [rows, set_rows] = useState<Person[]>([]);
  const [total, set_total] = useState(0);
  const [page, set_page] = useState(1);
  const [page_size] = useState(10);
  const [search, set_search] = useState('');
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    people_service
      .list({ page, page_size, search: search || undefined })
      .then((result) => {
        if (!is_active) return;
        set_rows(result.items);
        set_total(result.total);
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, [page, page_size, search]);

  const columns: Column<Person>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Person',
        cell: (row) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.display_name} src={row.avatar_url} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-medium text-fg">{row.display_name}</p>
              <p className="truncate text-xs text-fg-tertiary" data-ltr-field>
                {row.code}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'person_type',
        header: 'Type',
        cell: (row) => <PersonTypeBadge type={row.person_type} />,
      },
      {
        key: 'country',
        header: 'Country',
        cell: (row) => (
          <span className="text-fg-secondary">
            {row.country ? (find_country(row.country)?.name ?? row.country) : '—'}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        align: 'end',
        cell: (row) => <StatusBadge status={row.status} />,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="People"
        description="The directory of every person known to your organization — employees, contacts, auditors and external users."
      />

      <SearchField
        value={search}
        onChange={(value) => {
          set_page(1);
          set_search(value);
        }}
        placeholder="Search people by name or code…"
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(row) => row.id}
        is_loading={is_loading}
        onRowClick={(row) => router.push(`/people/${row.id}`)}
        empty_title={is_error ? 'Could not load people' : 'No people found'}
        empty_description={
          is_error
            ? 'Something went wrong while loading the directory. Please try again.'
            : search
              ? 'No people match your search. Try a different term.'
              : 'People will appear here once they are added to the organization.'
        }
      />

      {!is_loading && total > 0 ? (
        <Pagination page={page} page_size={page_size} total={total} onPageChange={set_page} />
      ) : null}
    </div>
  );
}

export default function PeoplePage() {
  return (
    <RequirePermission any_of={['access.people.view']}>
      <PeopleDirectory />
    </RequirePermission>
  );
}
