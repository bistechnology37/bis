'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, MoreHorizontal } from 'lucide-react';
import type { Company, RecordStatus } from '@/types';
import { company_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
import { find_country } from '@/config/reference_data';
import { format_date } from '@/localization/formatters';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { DataTable, type Column } from '@/components/data/data_table';
import { Pagination } from '@/components/data/pagination';
import { SearchField } from '@/components/data/search_field';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status_badge';
import { Drawer } from '@/components/ui/drawer';
import { DropdownMenu, type DropdownItem } from '@/components/ui/dropdown_menu';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { Select } from '@/components/forms/select';
import { ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { CompanyForm } from '@/features/companies/company_form';
import {
  company_defaults,
  company_values_to_input,
  company_values_to_patch,
} from '@/validation/enterprise';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'draft', label: 'Draft' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'all', label: 'All statuses' },
];

function country_name(code: string): string {
  return find_country(code)?.name ?? code;
}

export default function CompaniesPage() {
  return (
    <RequirePermission any_of={['enterprise.companies.view']}>
      <CompaniesView />
    </RequirePermission>
  );
}

function CompaniesView() {
  const router = useRouter();
  const actor = use_actor();
  const { can } = use_permissions();

  const [rows, set_rows] = useState<Company[]>([]);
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
  const [edit_target, set_edit_target] = useState<Company | null>(null);
  const [archive_target, set_archive_target] = useState<Company | null>(null);

  const can_create = can('enterprise.companies.create');
  const can_update = can('enterprise.companies.update');
  const can_archive = can('enterprise.companies.archive');
  const can_restore = can('enterprise.companies.restore');

  const load = useCallback(() => {
    set_loading(true);
    set_error(false);
    company_service
      .list({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status_filter === 'all' ? 'all' : (status_filter as RecordStatus),
        sort_by,
        sort_dir,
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
  }, [page, search, status_filter, sort_by, sort_dir]);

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

  async function handle_create(values: Parameters<typeof company_values_to_input>[0]) {
    const regional = await company_service.organization_regional();
    const result = await company_service.create(company_values_to_input(values, regional), actor);
    if (result.ok) {
      toast.success('Company created', `${result.data.display_name} was added.`);
      set_create_open(false);
      set_page(1);
      refresh();
      return { ok: true };
    }
    toast.error('Could not create company', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_edit(values: Parameters<typeof company_values_to_patch>[0]) {
    if (!edit_target) return { ok: false };
    const result = await company_service.update(edit_target.id, company_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Company updated', `${result.data.display_name} was saved.`);
      set_edit_target(null);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update company', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    if (!archive_target) return;
    const result = await company_service.archive(archive_target.id, actor);
    if (result.ok) {
      toast.success('Company archived', `${result.data.display_name} was archived.`);
      refresh();
    } else {
      // Business rule: active branches block archival — explain why.
      toast.error('Cannot archive company', result.error.message);
    }
    set_archive_target(null);
  }

  async function handle_restore(company: Company) {
    const result = await company_service.restore(company.id);
    if (result.ok) {
      toast.success('Company restored', `${result.data.display_name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore company', result.error.message);
    }
  }

  function row_actions(company: Company): React.ReactNode {
    const blocking_branches = company_service.active_branch_count(company.id);
    const items: DropdownItem[] = [
      { key: 'view', label: 'View details', onSelect: () => router.push(`/enterprise/companies/${company.id}`) },
    ];
    if (can_update) {
      items.push({ key: 'edit', label: 'Edit', onSelect: () => set_edit_target(company) });
    }
    if (can_archive && company.status === 'active') {
      items.push({
        key: 'archive',
        label: 'Archive',
        tone: 'danger',
        separator_before: true,
        disabled: blocking_branches > 0,
        disabled_reason:
          blocking_branches > 0
            ? `Blocked: ${blocking_branches} active branch(es). Archive or move them first.`
            : undefined,
        onSelect: () => set_archive_target(company),
      });
    }
    if (can_restore && company.status === 'archived') {
      items.push({ key: 'restore', label: 'Restore', separator_before: true, onSelect: () => handle_restore(company) });
    }
    return (
      <DropdownMenu
        label="Company actions"
        trigger={
          <Button variant="ghost" size="sm" aria-label="Company actions">
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        }
        items={items}
      />
    );
  }

  const columns: Column<Company>[] = [
    { key: 'code', header: 'Code', sortable: true, cell: (c) => <span className="font-medium text-fg" data-ltr-field>{c.code}</span> },
    { key: 'display_name', header: 'Company', sortable: true, cell: (c) => c.display_name },
    { key: 'country', header: 'Country', sortable: true, cell: (c) => country_name(c.country) },
    { key: 'status', header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
    { key: 'created_at', header: 'Created', sortable: true, align: 'end', cell: (c) => format_date(c.created_at) },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Enterprise', href: '/enterprise' }, { label: 'Companies' }]} />}
        title="Companies"
        description="Legal entities that belong to your organization."
        actions={
          can_create ? (
            <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
              Add company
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
      </div>

      {has_error ? (
        <ErrorState
          title="Could not load companies"
          description="Something went wrong while loading the list."
          action={<Button variant="secondary" onClick={refresh}>Try again</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            get_row_key={(c) => c.id}
            is_loading={is_loading}
            sort_by={sort_by}
            sort_dir={sort_dir}
            onSort={handle_sort}
            onRowClick={(c) => router.push(`/enterprise/companies/${c.id}`)}
            row_actions={row_actions}
            empty_title="No companies found"
            empty_description={
              search || status_filter !== 'active'
                ? 'Try adjusting your search or status filter.'
                : 'Add your first company to get started.'
            }
            empty_action={
              can_create && !search ? (
                <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
                  Add company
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
        title="Add company"
        description="Create a new legal entity under your organization."
      >
        <CompanyForm
          default_values={company_defaults()}
          submit_label="Create company"
          on_submit={handle_create}
          on_cancel={() => set_create_open(false)}
        />
      </Drawer>

      <Drawer
        open={Boolean(edit_target)}
        onOpenChange={(open) => !open && set_edit_target(null)}
        title="Edit company"
        description={edit_target?.display_name}
      >
        {edit_target ? (
          <CompanyForm
            default_values={company_defaults(edit_target)}
            submit_label="Save changes"
            on_submit={handle_edit}
            on_cancel={() => set_edit_target(null)}
          />
        ) : null}
      </Drawer>

      <ConfirmationDialog
        open={Boolean(archive_target)}
        onOpenChange={(open) => !open && set_archive_target(null)}
        title="Archive company?"
        description={
          archive_target
            ? `${archive_target.display_name} will be archived and hidden from active lists. You can restore it later.`
            : undefined
        }
        confirm_label="Archive"
        tone="danger"
        onConfirm={handle_archive}
      />
    </div>
  );
}
