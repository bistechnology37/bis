'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { SearchField } from '@/components/data/search_field';
import { Pagination } from '@/components/data/pagination';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RequirePermission } from '@/components/access/guards';
import { membership_service, people_service } from '@/services';
import { SEED_ORGANIZATION } from '@/mock/seed';
import type { Membership, Person } from '@/types';
import { MEMBERSHIP_TYPE_META, scope_label } from '@/features/people/access_shared';

const PAGE_SIZE = 10;

function MembershipsDirectory() {
  const router = useRouter();
  const [memberships, set_memberships] = useState<Membership[]>([]);
  const [people, set_people] = useState<Map<string, Person>>(new Map());
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [search, set_search] = useState('');
  const [page, set_page] = useState(1);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([
      membership_service.list({ page_size: 500 }),
      people_service.list({ page_size: 500 }),
    ])
      .then(([membership_page, people_page]) => {
        if (!is_active) return;
        set_memberships(membership_page.items);
        set_people(new Map(people_page.items.map((person) => [person.id, person])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return memberships;
    return memberships.filter((membership) => {
      const person = people.get(membership.person_id);
      return (
        (person?.display_name.toLowerCase().includes(term) ?? false) ||
        membership.code.toLowerCase().includes(term)
      );
    });
  }, [memberships, people, search]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const columns: Column<Membership>[] = useMemo(
    () => [
      {
        key: 'person',
        header: 'Member',
        cell: (row) => {
          const person = people.get(row.person_id);
          return (
            <div className="flex items-center gap-3">
              <Avatar name={person?.display_name ?? 'Unknown'} src={person?.avatar_url} size="sm" />
              <div className="min-w-0">
                <p className="truncate font-medium text-fg">{person?.display_name ?? 'Unknown person'}</p>
                <p className="truncate text-xs text-fg-tertiary" data-ltr-field>
                  {row.code}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        key: 'organization',
        header: 'Organization',
        cell: (row) => (
          <span className="text-fg-secondary">
            {row.organization_id === SEED_ORGANIZATION.id ? SEED_ORGANIZATION.name : 'Organization'}
          </span>
        ),
      },
      {
        key: 'company',
        header: 'Company',
        cell: (row) => (
          <span className="text-fg-secondary">
            {row.company_id ? scope_label('company', row.company_id) : '—'}
          </span>
        ),
      },
      {
        key: 'type',
        header: 'Type',
        cell: (row) => {
          const meta = MEMBERSHIP_TYPE_META[row.membership_type];
          return <Badge tone={meta.tone}>{meta.label}</Badge>;
        },
      },
      {
        key: 'primary',
        header: 'Primary',
        align: 'end',
        cell: (row) => (row.is_primary ? <Badge tone="info">Primary</Badge> : <span className="text-fg-tertiary">—</span>),
      },
    ],
    [people],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Memberships"
        description="Which people belong to which organization and company. Roles and permissions are managed separately."
      />

      <SearchField
        value={search}
        onChange={(value) => {
          set_page(1);
          set_search(value);
        }}
        placeholder="Search by member name or code…"
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        rows={paged}
        get_row_key={(row) => row.id}
        is_loading={is_loading}
        onRowClick={(row) => router.push(`/people/${row.person_id}`)}
        empty_title={is_error ? 'Could not load memberships' : 'No memberships'}
        empty_description={
          is_error
            ? 'Something went wrong while loading memberships. Please try again.'
            : search
              ? 'No memberships match your search.'
              : 'Memberships will appear here once people join the organization.'
        }
      />

      {!is_loading && filtered.length > 0 ? (
        <Pagination page={page} page_size={PAGE_SIZE} total={filtered.length} onPageChange={set_page} />
      ) : null}
    </div>
  );
}

export default function MembershipsPage() {
  return (
    <RequirePermission any_of={['access.memberships.view']}>
      <MembershipsDirectory />
    </RequirePermission>
  );
}
