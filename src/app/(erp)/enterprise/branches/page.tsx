'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, MoreHorizontal } from 'lucide-react';
import type { Branch, Company, RecordStatus } from '@/types';
import { branch_service, company_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
import { format_date } from '@/localization/formatters';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { DataTable, type Column } from '@/components/data/data_table';
import { Pagination } from '@/components/data/pagination';
import { SearchField } from '@/components/data/search_field';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status_badge';
import { Drawer } from '@/components/ui/drawer';
import { DropdownMenu, type DropdownItem } from '@/components/ui/dropdown_menu';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { Select } from '@/components/forms/select';
import { ErrorState } from '@/components/feedback/states';
import { Spinner } from '@/components/feedback/spinner';
import { RequirePermission } from '@/components/access/guards';
import { BranchForm } from '@/features/branches/branch_form';
import { branch_defaults, branch_values_to_input, branch_values_to_patch } from '@/validation/enterprise';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'draft', label: 'Draft' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'all', label: 'All statuses' },
];

export default function BranchesPage() {
  return (
    <RequirePermission any_of={['enterprise.branches.view']}>
      <Suspense fallback={<div className="flex justify-center py-16"><Spinner /></div>}>
        <BranchesView />
      </Suspense>
    </RequirePermission>
  );
}

function BranchesView() {
  const router = useRouter();
  const search_params = useSearchParams();
  const company_filter = search_params.get('company_id') ?? '';
  const actor = use_actor();
  const { can } = use_permissions();

  const [rows, set_rows] = useState<Branch[]>([]);
  const [companies, set_companies] = useState<Company[]>([]);
  const [total, set_total] = useState(0);
  const [page, set_page] = useState(1);
  const [search, set_search] = useState('');
  const [status_filter, set_status_filter] = useState('active');
  const [sort_by, set_sort_by] = useState('code');
  const [sort_dir, set_sort_dir] = useState<'asc' | 'desc'>('asc');
  const [is_loading, set_loading] = useState(true);
  const [has_error, set_error] = useState(false);
  const [reload_key, set_reload_key] = useState(0);

  const [is_create_open, set_create_open] = useState(false);
  const [edit_target, set_edit_target] = useState<Branch | null>(null);
  const [archive_target, set_archive_target] = useState<Branch | null>(null);

  const can_create = can('enterprise.branches.create');
  const can_update = can('enterprise.branches.update');
  const can_archive = can('enterprise.branches.archive');
  const can_restore = can('enterprise.branches.restore');

  const company_map = useMemo(() => {
    const map = new Map<string, Company>();
    companies.forEach((c) => map.set(c.id, c));
    return map;
  }, [companies]);

  const active_companies = useMemo(() => companies.filter((c) => c.status === 'active'), [companies]);

  // Companies power both the parent select and the company-name lookup.
  useEffect(() => {
    company_service.list({ status: 'all', page_size: 500 }).then((p) => set_companies(p.items));
  }, []);

  const load = useCallback(() => {
    set_loading(true);
    set_error(false);
    branch_service
      .list({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status_filter === 'all' ? 'all' : (status_filter as RecordStatus),
        sort_by,
        sort_dir,
        filters: company_filter ? { company_id: company_filter } : undefined,
      })
      .then((result) => {
        set_rows(result.items);
        set_total(result.total);
        set_loading(false);
      })
      .catch(() => {
        set_error(true);
        set_loading(false);
      });
  }, [page, search, status_filter, sort_by, sort_dir, company_filter]);

  useEffect(() => {
    load();
  }, [load, reload_key]);

  const refresh = () => set_reload_key((k) => k + 1);

  function handle_sort(key: string) {
    if (sort_by === key) {
      set_sort_dir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      set_sort_by(key);
      set_sort_dir('asc');
    }
    set_page(1);
  }

  async function handle_create(values: Parameters<typeof branch_values_to_input>[0]) {
    const result = await branch_service.create(branch_values_to_input(values), actor);
    if (result.ok) {
      toast.success('Branch created', `${result.data.name} was added.`);
      set_create_open(false);
      set_page(1);
      refresh();
      return { ok: true };
    }
    toast.error('Could not create branch', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_edit(values: Parameters<typeof branch_values_to_patch>[0]) {
    if (!edit_target) return { ok: false };
    const result = await branch_service.update(edit_target.id, branch_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Branch updated', `${result.data.name} was saved.`);
      set_edit_target(null);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update branch', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    if (!archive_target) return;
    const result = await branch_service.archive(archive_target.id, actor);
    if (result.ok) {
      toast.success('Branch archived', `${result.data.name} was archived.`);
      refresh();
    } else {
      toast.error('Cannot archive branch', result.error.message);
    }
    set_archive_target(null);
  }

  async function handle_restore(branch: Branch) {
    const result = await branch_service.restore(branch.id);
    if (result.ok) {
      toast.success('Branch restored', `${result.data.name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore branch', result.error.message);
    }
  }

  function row_actions(branch: Branch): React.ReactNode {
    const blocking_depts = branch_service.active_department_count(branch.id);
    const items: DropdownItem[] = [
      { key: 'view', label: 'View details', onSelect: () => router.push(`/enterprise/branches/${branch.id}`) },
    ];
    if (can_update) items.push({ key: 'edit', label: 'Edit', onSelect: () => set_edit_target(branch) });
    if (can_archive && branch.status === 'active') {
      items.push({
        key: 'archive',
        label: 'Archive',
        tone: 'danger',
        separator_before: true,
        disabled: blocking_depts > 0,
        disabled_reason:
          blocking_depts > 0 ? `Blocked: ${blocking_depts} active department(s). Archive them first.` : undefined,
        onSelect: () => set_archive_target(branch),
      });
    }
    if (can_restore && branch.status === 'archived') {
      items.push({ key: 'restore', label: 'Restore', separator_before: true, onSelect: () => handle_restore(branch) });
    }
    return (
      <DropdownMenu
        label="Branch actions"
        trigger={
          <Button variant="ghost" size="sm" aria-label="Branch actions">
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        }
        items={items}
      />
    );
  }

  const columns: Column<Branch>[] = [
    { key: 'code', header: 'Code', sortable: true, cell: (b) => <span className="font-medium text-fg" data-ltr-field>{b.code}</span> },
    { key: 'name', header: 'Branch', sortable: true, cell: (b) => b.name },
    {
      key: 'company_id',
      header: 'Company',
      cell: (b) => company_map.get(b.company_id)?.display_name ?? '—',
    },
    { key: 'branch_type', header: 'Type', cell: (b) => b.branch_type },
    {
      key: 'is_head_office',
      header: 'Head office',
      cell: (b) => (b.is_head_office ? <Badge tone="brand">Head office</Badge> : <span className="text-fg-tertiary">—</span>),
    },
    { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} /> },
    { key: 'created_at', header: 'Created', sortable: true, align: 'end', cell: (b) => format_date(b.created_at) },
  ];

  const create_defaults = { ...branch_defaults(), company_id: company_filter };
  const filtered_company_name = company_filter ? company_map.get(company_filter)?.display_name : undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Enterprise', href: '/enterprise' }, { label: 'Branches' }]} />}
        title="Branches"
        description={
          filtered_company_name
            ? `Branches of ${filtered_company_name}.`
            : 'Physical locations that belong to your companies.'
        }
        actions={
          can_create ? (
            <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
              Add branch
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchField
          value={search}
          onChange={(v) => {
            set_search(v);
            set_page(1);
          }}
          placeholder="Search by name or code…"
          className="sm:max-w-xs"
        />
        <div className="sm:w-48">
          <Select
            options={STATUS_OPTIONS}
            value={status_filter}
            onChange={(e) => {
              set_status_filter(e.target.value);
              set_page(1);
            }}
            aria-label="Filter by status"
          />
        </div>
        {company_filter ? (
          <Button variant="ghost" size="sm" onClick={() => router.push('/enterprise/branches')}>
            Clear company filter
          </Button>
        ) : null}
      </div>

      {has_error ? (
        <ErrorState
          title="Could not load branches"
          description="Something went wrong while loading the list."
          action={<Button variant="secondary" onClick={refresh}>Try again</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            get_row_key={(b) => b.id}
            is_loading={is_loading}
            sort_by={sort_by}
            sort_dir={sort_dir}
            onSort={handle_sort}
            onRowClick={(b) => router.push(`/enterprise/branches/${b.id}`)}
            row_actions={row_actions}
            empty_title="No branches found"
            empty_description={
              search || status_filter !== 'active'
                ? 'Try adjusting your search or status filter.'
                : 'Add your first branch to get started.'
            }
            empty_action={
              can_create && !search ? (
                <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
                  Add branch
                </Button>
              ) : undefined
            }
          />
          {total > PAGE_SIZE ? (
            <Pagination page={page} page_size={PAGE_SIZE} total={total} onPageChange={set_page} />
          ) : null}
        </>
      )}

      <Drawer
        open={is_create_open}
        onOpenChange={set_create_open}
        title="Add branch"
        description="Create a new branch under one of your companies."
      >
        <BranchForm
          default_values={create_defaults}
          submit_label="Create branch"
          companies={active_companies}
          on_submit={handle_create}
          on_cancel={() => set_create_open(false)}
        />
      </Drawer>

      <Drawer
        open={Boolean(edit_target)}
        onOpenChange={(open) => !open && set_edit_target(null)}
        title="Edit branch"
        description={edit_target?.name}
      >
        {edit_target ? (
          <BranchForm
            default_values={branch_defaults(edit_target)}
            submit_label="Save changes"
            companies={active_companies}
            is_parent_locked
            on_submit={handle_edit}
            on_cancel={() => set_edit_target(null)}
          />
        ) : null}
      </Drawer>

      <ConfirmationDialog
        open={Boolean(archive_target)}
        onOpenChange={(open) => !open && set_archive_target(null)}
        title="Archive branch?"
        description={
          archive_target
            ? `${archive_target.name} will be archived and hidden from active lists. You can restore it later.`
            : undefined
        }
        confirm_label="Archive"
        tone="danger"
        onConfirm={handle_archive}
      />
    </div>
  );
}
