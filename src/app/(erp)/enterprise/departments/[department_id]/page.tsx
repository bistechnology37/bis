'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Pencil, Archive, RotateCcw, Boxes } from 'lucide-react';
import type { Branch, Department } from '@/types';
import { branch_service, department_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
import { format_date } from '@/localization/formatters';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status_badge';
import { Drawer } from '@/components/ui/drawer';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DescriptionList, type DescriptionItem } from '@/components/data/description_list';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { AuditTimeline } from '@/components/enterprise/audit_timeline';
import { DepartmentForm } from '@/features/departments/department_form';
import { department_defaults, department_values_to_patch } from '@/validation/enterprise';

export default function DepartmentDetailPage() {
  return (
    <RequirePermission any_of={['enterprise.departments.view']}>
      <DepartmentDetailView />
    </RequirePermission>
  );
}

function DepartmentDetailView() {
  const params = useParams<{ department_id: string }>();
  const department_id = params.department_id;
  const router = useRouter();
  const actor = use_actor();
  const { can } = use_permissions();

  const [department, set_department] = useState<Department | null>(null);
  const [branch, set_branch] = useState<Branch | null>(null);
  const [active_branches, set_active_branches] = useState<Branch[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [not_found, set_not_found] = useState(false);
  const [reload_key, set_reload_key] = useState(0);

  const [is_edit_open, set_edit_open] = useState(false);
  const [is_archive_open, set_archive_open] = useState(false);

  const can_update = can('enterprise.departments.update');
  const can_archive = can('enterprise.departments.archive');
  const can_restore = can('enterprise.departments.restore');

  const load = useCallback(() => {
    set_loading(true);
    department_service
      .get(department_id)
      .then(async (found) => {
        if (!found) {
          set_not_found(true);
          set_loading(false);
          return;
        }
        set_department(found);
        const [parent, branch_page] = await Promise.all([
          branch_service.get(found.branch_id),
          branch_service.list({ status: 'active', page_size: 500 }),
        ]);
        set_branch(parent);
        set_active_branches(branch_page.items);
        set_loading(false);
      })
      .catch(() => {
        set_not_found(true);
        set_loading(false);
      });
  }, [department_id]);

  useEffect(() => {
    load();
  }, [load, reload_key]);

  const refresh = () => set_reload_key((k) => k + 1);

  async function handle_edit(values: Parameters<typeof department_values_to_patch>[0]) {
    const result = await department_service.update(department_id, department_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Department updated', `${result.data.name} was saved.`);
      set_edit_open(false);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update department', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    const result = await department_service.archive(department_id, actor);
    if (result.ok) {
      toast.success('Department archived', `${result.data.name} was archived.`);
      refresh();
    } else {
      toast.error('Cannot archive department', result.error.message);
    }
    set_archive_open(false);
  }

  async function handle_restore() {
    const result = await department_service.restore(department_id);
    if (result.ok) {
      toast.success('Department restored', `${result.data.name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore department', result.error.message);
    }
  }

  if (is_loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (not_found || !department) {
    return (
      <ErrorState
        title="Department not found"
        description="This department may have been removed or the link is incorrect."
        action={
          <Button variant="secondary" onClick={() => router.push('/enterprise/departments')}>
            Back to departments
          </Button>
        }
      />
    );
  }

  const detail_items: DescriptionItem[] = [
    { term: 'Code', value: <span data-ltr-field>{department.code}</span> },
    {
      term: 'Branch',
      value: branch ? (
        <a href={`/enterprise/branches/${branch.id}`} className="text-fg-link hover:underline">
          {branch.name}
        </a>
      ) : (
        '—'
      ),
    },
    { term: 'Department type', value: department.department_type },
    { term: 'Cost center', value: <span data-ltr-field>{department.cost_center ?? '—'}</span> },
    { term: 'Created', value: format_date(department.created_at) },
    { term: 'Last updated', value: format_date(department.updated_at) },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: 'Enterprise', href: '/enterprise' },
              { label: 'Departments', href: '/enterprise/departments' },
              { label: department.name },
            ]}
          />
        }
        title={
          <span className="flex items-center gap-3">
            {department.name}
            <StatusBadge status={department.status} />
          </span>
        }
        description={branch ? `Department of ${branch.name}` : undefined}
        actions={
          <>
            {can_update ? (
              <Button variant="secondary" start_icon={<Pencil className="size-4" aria-hidden />} onClick={() => set_edit_open(true)}>
                Edit
              </Button>
            ) : null}
            {can_archive && department.status === 'active' ? (
              <Button variant="danger" start_icon={<Archive className="size-4" aria-hidden />} onClick={() => set_archive_open(true)}>
                Archive
              </Button>
            ) : null}
            {can_restore && department.status === 'archived' ? (
              <Button variant="secondary" start_icon={<RotateCcw className="size-4" aria-hidden />} onClick={handle_restore}>
                Restore
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department details</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList items={detail_items} />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <div className="flex items-center gap-2 border-b border-stroke-subtle px-5 py-4">
            <Boxes className="size-4 text-fg-tertiary" aria-hidden />
            <CardTitle>Audit history</CardTitle>
          </div>
          <CardContent>
            <AuditTimeline resource_id={department.id} />
          </CardContent>
        </Card>
      </div>

      <Drawer open={is_edit_open} onOpenChange={set_edit_open} title="Edit department" description={department.name}>
        <DepartmentForm
          default_values={department_defaults(department)}
          submit_label="Save changes"
          branches={active_branches}
          is_parent_locked
          on_submit={handle_edit}
          on_cancel={() => set_edit_open(false)}
        />
      </Drawer>

      <ConfirmationDialog
        open={is_archive_open}
        onOpenChange={set_archive_open}
        title="Archive department?"
        description={`${department.name} will be archived and hidden from active lists. You can restore it later.`}
        confirm_label="Archive"
        tone="danger"
        onConfirm={handle_archive}
      />
    </div>
  );
}
