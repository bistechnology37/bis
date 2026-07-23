'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { SearchField } from '@/components/data/search_field';
import { Pagination } from '@/components/data/pagination';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RequirePermission } from '@/components/access/guards';
import { people_service } from '@/services';
import { format_relative } from '@/localization/formatters';
import type { Person, UserAccount } from '@/types';
import { AccountStatusBadge, AUTH_PROVIDER_LABEL } from '@/features/people/access_shared';

interface AccountRow {
  account: UserAccount;
  person: Person;
}

const PAGE_SIZE = 10;

function UserAccountsDirectory() {
  const router = useRouter();
  const [rows, set_rows] = useState<AccountRow[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [search, set_search] = useState('');
  const [page, set_page] = useState(1);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    people_service
      .list({ page_size: 500 })
      .then(async (people_page) => {
        const detailed = await Promise.all(
          people_page.items.map((person) => people_service.get_with_access(person.id)),
        );
        if (!is_active) return;
        const accounts: AccountRow[] = detailed
          .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry?.account))
          .map((entry) => ({ account: entry.account as UserAccount, person: entry }));
        set_rows(accounts);
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (row) =>
        row.account.email.toLowerCase().includes(term) ||
        (row.account.username ?? '').toLowerCase().includes(term) ||
        row.person.display_name.toLowerCase().includes(term),
    );
  }, [rows, search]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const columns: Column<AccountRow>[] = useMemo(
    () => [
      {
        key: 'person',
        header: 'Account holder',
        cell: (row) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.person.display_name} src={row.person.avatar_url} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-medium text-fg">{row.person.display_name}</p>
              <p className="truncate text-xs text-fg-tertiary" data-ltr-field>
                {row.account.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'username',
        header: 'Username',
        cell: (row) => (
          <span className="text-fg-secondary" data-ltr-field>
            {row.account.username ?? '—'}
          </span>
        ),
      },
      {
        key: 'provider',
        header: 'Sign-in method',
        cell: (row) => <Badge tone="neutral">{AUTH_PROVIDER_LABEL[row.account.auth_provider]}</Badge>,
      },
      {
        key: 'status',
        header: 'Status',
        cell: (row) => <AccountStatusBadge status={row.account.account_status} />,
      },
      {
        key: 'last_login',
        header: 'Last sign-in',
        cell: (row) => (
          <span className="text-fg-secondary">
            {row.account.last_login_at ? format_relative(row.account.last_login_at) : 'Never'}
          </span>
        ),
      },
      {
        key: 'mfa',
        header: 'MFA',
        align: 'end',
        cell: (row) =>
          row.account.mfa_enabled ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success-text">
              <ShieldCheck className="size-3.5" aria-hidden /> On
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-fg-tertiary">
              <ShieldOff className="size-3.5" aria-hidden /> Off
            </span>
          ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="User accounts"
        description="Sign-in identities. A user account is separate from the person it belongs to — not every person can sign in."
      />

      <SearchField
        value={search}
        onChange={(value) => {
          set_page(1);
          set_search(value);
        }}
        placeholder="Search by email, username or name…"
        className="max-w-sm"
      />

      <DataTable
        columns={columns}
        rows={paged}
        get_row_key={(row) => row.account.id}
        is_loading={is_loading}
        onRowClick={(row) => router.push(`/people/${row.person.id}`)}
        empty_title={is_error ? 'Could not load accounts' : 'No user accounts'}
        empty_description={
          is_error
            ? 'Something went wrong while loading user accounts. Please try again.'
            : search
              ? 'No accounts match your search.'
              : 'User accounts will appear here once people are invited to sign in.'
        }
      />

      {!is_loading && filtered.length > 0 ? (
        <Pagination page={page} page_size={PAGE_SIZE} total={filtered.length} onPageChange={set_page} />
      ) : null}
    </div>
  );
}

export default function UserAccountsPage() {
  return (
    <RequirePermission any_of={['access.user_accounts.view']}>
      <UserAccountsDirectory />
    </RequirePermission>
  );
}
