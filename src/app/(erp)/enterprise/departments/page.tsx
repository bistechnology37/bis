'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, MoreHorizontal } from 'lucide-react';
import type { Branch, Department, RecordStatus } from '@/types';
import { branch_service, department_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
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
import { Spinner } from '@/components/feedback/spinner';
import { RequirePermission } from '@/components/access/guards';
import { DepartmentForm } from '@/features/departments/department_form';
import {
  department_defaults,
  department_values_to_input,
  department_values_to_patch,
} from '@/validation/enterprise';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
  { value: 'draft', label: 'Draft' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'all', label: 'All statuses' },
];

export default function DepartmentsPage() {
  return (
    <RequirePermission any_of={['enterprise.departments.view']}>
      <Suspense fallback={<div className="flex justify-center py-16"><Spinner /></div>}>
        <DepartmentsView />
      </Suspense>
    </RequirePermission>
  );
}

function DepartmentsView() {
  const router = useRouter();
  const search_params = useSearchParams();
  const branch_filter = search_params.get('branch_id') ?? '';
  const actor = use_actor();
  const { can } = use_permissions();

  const [rows, set_rows] = useState<Department[]>([]);
  const [branches, set_branches] = useState<Branch[]>([]);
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
  const [edit_target, set_edit_target] = useState<Department | null>(null);
  const [archive_target, set_archive_target] = useState<Department | null>(null);

  const can_create = can('enterprise.departments.create');
  const can_update = can('enterprise.departments.update');
  const can_archive = can('enterprise.departments.archive');
  const can_restore = can('enterprise.departments.restore');

  const branch_map = useMemo(() => {
    const map = new Map<string, Branch>();
    branches.forEach((b) => map.set(b.id, b));
    return map;
  }, [branches]);

  const active_branches = useMemo(() => branches.filter((b) => b.status === 'active'), [branches]);

  useEffect(() => {
    branch_service.list({ status: 'all', page_size: 500 }).then((p) => set_branches(p.items));
  }, []);

  const load = useCallback(() => {
    set_loading(true);
    set_error(false);
    department_service
      .list({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
        status: status_filter === 'all' ? 'all' : (status_filter as RecordStatus),
        sort_by,
        sort_dir,
        filters: branch_filter ? { branch_id: branch_filter } : undefined,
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
  }, [page, search, status_filter, sort_by, sort_dir, branch_filter]);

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

  async function handle_create(values: Parameters<typeof department_values_to_input>[0]) {
    const result = await department_service.create(department_values_to_input(values), actor);
    if (result.ok) {
      toast.success('Department created', `${result.data.name} was added.`);
      set_create_open(false);
      set_page(1);
      refresh();
      return { ok: true };
    }
    toast.error('Could not create department', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_edit(values: Parameters<typeof department_values_to_patch>[0]) {
    if (!edit_target) return { ok: false };
    const result = await department_service.update(edit_target.id, department_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Department updated', `${result.data.name} was saved.`);
      set_edit_target(null);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update department', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    if (!archive_target) return;
    const result = await department_service.archive(archive_target.id, actor);
    if (result.ok) {
      toast.success('Department archived', `${result.data.name} was archived.`);
      refresh();
    } else {
      toast.error('Cannot archive department', result.error.message);
    }
    set_archive_target(null);
  }

  async function handle_restore(department: Department) {
    const result = await department_service.restore(department.id);
    if (result.ok) {
      toast.success('Department restored', `${result.data.name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore department', result.error.message);
    }
  }

  function row_actions(department: Department): React.ReactNode {
    const items: DropdownItem[] = [
      { key: 'view', label: 'View details', onSelect: () => router.push(`/enterprise/departments/${department.id}`) },
    ];
    if (can_update) items.push({ key: 'edit', label: 'Edit', onSelect: () => set_edit_target(department) });
    if (can_archive && department.status === 'active') {
      items.push({ key: 'archive', label: 'Archive', tone: 'danger', separator_before: true, onSelect: () => set_archive_target(department) });
    }
    if (can_restore && department.status === 'archived') {
      items.push({ key: 'restore', label: 'Restore', separator_before: true, onSelect: () => handle_restore(department) });
    }
    return (
      <DropdownMenu
        label="Department actions"
        trigger={
          <Button variant="ghost" size="sm" aria-label="Department actions">
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        }
        items={items}
      />
    );
  }

  const columns: Column<Department>[] = [
    { key: 'code', header: 'Code', sortable: true, cell: (d) => <span className="font-medium text-fg" data-ltr-field>{d.code}</span> },
    { key: 'name', header: 'Department', sortable: true, cell: (d) => d.name },
    { key: 'department_type', header: 'Type', cell: (d) => d.department_type },
    { key: 'branch_id', header: 'Branch', cell: (d) => branch_map.get(d.branch_id)?.name ?? '—' },
    { key: 'cost_center', header: 'Cost center', cell: (d) => <span data-ltr-field>{d.cost_center ?? '—'}</span> },
    { key: 'status', header: 'Status', cell: (d) => <StatusBadge status={d.status} /> },
    { key: 'created_at', header: 'Created', sortable: true, align: 'end', cell: (d) => format_date(d.created_at) },
  ];

  const create_defaults = { ...department_defaults(), branch_id: branch_filter };
  const filtered_branch_name = branch_filter ? branch_map.get(branch_filter)?.name : undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Enterprise', href: '/enterprise' }, { label: 'Departments' }]} />}
        title="Departments"
        description={
          filtered_branch_name ? `Departments of ${filtered_branch_name}.` : 'Functional units that belong to your branches.'
        }
        actions={
          can_create ? (
            <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
              Add department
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
          placeholder="Search by name, code or cost center…"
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
        {branch_filter ? (
          <Button variant="ghost" size="sm" onClick={() => router.push('/enterprise/departments')}>
            Clear branch filter
          </Button>
        ) : null}
      </div>

      {has_error ? (
        <ErrorState
          title="Could not load departments"
          description="Something went wrong while loading the list."
          action={<Button variant="secondary" onClick={refresh}>Try again</Button>}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            get_row_key={(d) => d.id}
            is_loading={is_loading}
            sort_by={sort_by}
            sort_dir={sort_dir}
            onSort={handle_sort}
            onRowClick={(d) => router.push(`/enterprise/departments/${d.id}`)}
            row_actions={row_actions}
            empty_title="No departments found"
            empty_description={
              search || status_filter !== 'active'
                ? 'Try adjusting your search or status filter.'
                : 'Add your first department to get started.'
            }
            empty_action={
              can_create && !search ? (
                <Button start_icon={<Plus className="size-4" aria-hidden />} onClick={() => set_create_open(true)}>
                  Add department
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
        title="Add department"
        description="Create a new department under one of your branches."
      >
        <DepartmentForm
          default_values={create_defaults}
          submit_label="Create department"
          branches={active_branches}
          on_submit={handle_create}
          on_cancel={() => set_create_open(false)}
        />
      </Drawer>

      <Drawer
        open={Boolean(edit_target)}
        onOpenChange={(open) => !open && set_edit_target(null)}
        title="Edit department"
        description={edit_target?.name}
      >
        {edit_target ? (
          <DepartmentForm
            default_values={department_defaults(edit_target)}
            submit_label="Save changes"
            branches={active_branches}
            is_parent_locked
            on_submit={handle_edit}
            on_cancel={() => set_edit_target(null)}
          />
        ) : null}
      </Drawer>

      <ConfirmationDialog
        open={Boolean(archive_target)}
        onOpenChange={(open) => !open && set_archive_target(null)}
        title="Archive department?"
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
