'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Pencil, Archive, RotateCcw, MapPin } from 'lucide-react';
import type { Branch, Company, Department } from '@/types';
import { branch_service, company_service, department_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
import { find_country } from '@/config/reference_data';
import { format_date } from '@/localization/formatters';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status_badge';
import { Drawer } from '@/components/ui/drawer';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DescriptionList, type DescriptionItem } from '@/components/data/description_list';
import { DataTable, type Column } from '@/components/data/data_table';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { AuditTimeline } from '@/components/enterprise/audit_timeline';
import { BranchForm } from '@/features/branches/branch_form';
import { branch_defaults, branch_values_to_patch } from '@/validation/enterprise';

function format_address(branch: Branch): string {
  const a = branch.address;
  const country = a.country ? find_country(a.country)?.name ?? a.country : null;
  const parts = [a.line1, a.line2, a.city, a.state, a.postal_code, country].filter(Boolean);
  return parts.length ? parts.join(', ') : '—';
}

export default function BranchDetailPage() {
  return (
    <RequirePermission any_of={['enterprise.branches.view']}>
      <BranchDetailView />
    </RequirePermission>
  );
}

function BranchDetailView() {
  const params = useParams<{ branch_id: string }>();
  const branch_id = params.branch_id;
  const router = useRouter();
  const actor = use_actor();
  const { can } = use_permissions();

  const [branch, set_branch] = useState<Branch | null>(null);
  const [company, set_company] = useState<Company | null>(null);
  const [departments, set_departments] = useState<Department[]>([]);
  const [active_companies, set_active_companies] = useState<Company[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [not_found, set_not_found] = useState(false);
  const [reload_key, set_reload_key] = useState(0);

  const [is_edit_open, set_edit_open] = useState(false);
  const [is_archive_open, set_archive_open] = useState(false);

  const can_update = can('enterprise.branches.update');
  const can_archive = can('enterprise.branches.archive');
  const can_restore = can('enterprise.branches.restore');
  const can_view_departments = can('enterprise.departments.view');

  const load = useCallback(() => {
    set_loading(true);
    branch_service
      .get(branch_id)
      .then(async (found) => {
        if (!found) {
          set_not_found(true);
          set_loading(false);
          return;
        }
        set_branch(found);
        const [parent, dept_page, company_page] = await Promise.all([
          company_service.get(found.company_id),
          department_service.list({ filters: { branch_id }, status: 'all', page_size: 100 }),
          company_service.list({ status: 'active', page_size: 500 }),
        ]);
        set_company(parent);
        set_departments(dept_page.items);
        set_active_companies(company_page.items);
        set_loading(false);
      })
      .catch(() => {
        set_not_found(true);
        set_loading(false);
      });
  }, [branch_id]);

  useEffect(() => {
    load();
  }, [load, reload_key]);

  const refresh = () => set_reload_key((k) => k + 1);

  async function handle_edit(values: Parameters<typeof branch_values_to_patch>[0]) {
    const result = await branch_service.update(branch_id, branch_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Branch updated', `${result.data.name} was saved.`);
      set_edit_open(false);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update branch', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    const result = await branch_service.archive(branch_id, actor);
    if (result.ok) {
      toast.success('Branch archived', `${result.data.name} was archived.`);
      refresh();
    } else {
      toast.error('Cannot archive branch', result.error.message);
    }
    set_archive_open(false);
  }

  async function handle_restore() {
    const result = await branch_service.restore(branch_id);
    if (result.ok) {
      toast.success('Branch restored', `${result.data.name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore branch', result.error.message);
    }
  }

  if (is_loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (not_found || !branch) {
    return (
      <ErrorState
        title="Branch not found"
        description="This branch may have been removed or the link is incorrect."
        action={
          <Button variant="secondary" onClick={() => router.push('/enterprise/branches')}>
            Back to branches
          </Button>
        }
      />
    );
  }

  const blocking_depts = branch_service.active_department_count(branch.id);

  const detail_items: DescriptionItem[] = [
    { term: 'Code', value: <span data-ltr-field>{branch.code}</span> },
    {
      term: 'Company',
      value: company ? (
        <a href={`/enterprise/companies/${company.id}`} className="text-fg-link hover:underline">
          {company.display_name}
        </a>
      ) : (
        '—'
      ),
    },
    { term: 'Branch type', value: branch.branch_type },
    { term: 'Head office', value: branch.is_head_office ? <Badge tone="brand">Yes</Badge> : 'No' },
    { term: 'Business email', value: branch.business_email ?? '—' },
    { term: 'Business phone', value: branch.business_phone ?? '—' },
    { term: 'Timezone', value: branch.timezone },
    { term: 'Created', value: format_date(branch.created_at) },
    { term: 'Address', value: format_address(branch), full_width: true },
  ];

  const dept_columns: Column<Department>[] = [
    { key: 'code', header: 'Code', cell: (d) => <span data-ltr-field>{d.code}</span> },
    { key: 'name', header: 'Department', cell: (d) => d.name },
    { key: 'department_type', header: 'Type', cell: (d) => d.department_type },
    { key: 'cost_center', header: 'Cost center', cell: (d) => d.cost_center ?? '—' },
    { key: 'status', header: 'Status', cell: (d) => <StatusBadge status={d.status} /> },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: 'Enterprise', href: '/enterprise' },
              { label: 'Branches', href: '/enterprise/branches' },
              { label: branch.name },
            ]}
          />
        }
        title={
          <span className="flex items-center gap-3">
            {branch.name}
            <StatusBadge status={branch.status} />
          </span>
        }
        description={company ? `Branch of ${company.display_name}` : undefined}
        actions={
          <>
            {can_update ? (
              <Button variant="secondary" start_icon={<Pencil className="size-4" aria-hidden />} onClick={() => set_edit_open(true)}>
                Edit
              </Button>
            ) : null}
            {can_archive && branch.status === 'active' ? (
              <Button
                variant="danger"
                start_icon={<Archive className="size-4" aria-hidden />}
                onClick={() => set_archive_open(true)}
                disabled={blocking_depts > 0}
                title={blocking_depts > 0 ? `Blocked: ${blocking_depts} active department(s). Archive them first.` : undefined}
              >
                Archive
              </Button>
            ) : null}
            {can_restore && branch.status === 'archived' ? (
              <Button variant="secondary" start_icon={<RotateCcw className="size-4" aria-hidden />} onClick={handle_restore}>
                Restore
              </Button>
            ) : null}
          </>
        }
      />

      {can_archive && branch.status === 'active' && blocking_depts > 0 ? (
        <p className="rounded-md border border-warning-border bg-warning-subtle px-3 py-2 text-sm text-warning-text">
          This branch has {blocking_depts} active department(s), so it cannot be archived yet. Archive its departments
          first.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Branch details</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList items={detail_items} />
            </CardContent>
          </Card>

          {can_view_departments ? (
            <Card>
              <CardHeader>
                <CardTitle>Departments</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={dept_columns}
                  rows={departments}
                  get_row_key={(d) => d.id}
                  onRowClick={(d) => router.push(`/enterprise/departments/${d.id}`)}
                  empty_title="No departments"
                  empty_description="This branch has no departments yet."
                />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <Card className="h-fit">
          <div className="flex items-center gap-2 border-b border-stroke-subtle px-5 py-4">
            <MapPin className="size-4 text-fg-tertiary" aria-hidden />
            <CardTitle>Audit history</CardTitle>
          </div>
          <CardContent>
            <AuditTimeline resource_id={branch.id} />
          </CardContent>
        </Card>
      </div>

      <Drawer open={is_edit_open} onOpenChange={set_edit_open} title="Edit branch" description={branch.name}>
        <BranchForm
          default_values={branch_defaults(branch)}
          submit_label="Save changes"
          companies={active_companies}
          is_parent_locked
          on_submit={handle_edit}
          on_cancel={() => set_edit_open(false)}
        />
      </Drawer>

      <ConfirmationDialog
        open={is_archive_open}
        onOpenChange={set_archive_open}
        title="Archive branch?"
        description={`${branch.name} will be archived and hidden from active lists. You can restore it later.`}
        confirm_label="Archive"
        tone="danger"
        onConfirm={handle_archive}
      />
    </div>
  );
}
