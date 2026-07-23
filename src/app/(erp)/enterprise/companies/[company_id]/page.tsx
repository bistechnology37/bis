'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Pencil, Archive, RotateCcw, Building2 } from 'lucide-react';
import type { Branch, Company } from '@/types';
import { branch_service, company_service } from '@/services';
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
import { CompanyForm } from '@/features/companies/company_form';
import { company_defaults, company_values_to_patch } from '@/validation/enterprise';

function country_name(code: string | null): string {
  if (!code) return '—';
  return find_country(code)?.name ?? code;
}

function format_address(company: Company): string {
  const a = company.address;
  const parts = [a.line1, a.line2, a.city, a.state, a.postal_code, country_name(a.country)].filter(Boolean);
  return parts.length ? parts.join(', ') : '—';
}

// Inheritance marker shown next to fields sourced from the organization.
function inherited_badge(company: Company, field: string) {
  return company.inherited_fields.includes(field) ? (
    <Badge tone="info">Inherited from organization</Badge>
  ) : undefined;
}

export default function CompanyDetailPage() {
  return (
    <RequirePermission any_of={['enterprise.companies.view']}>
      <CompanyDetailView />
    </RequirePermission>
  );
}

function CompanyDetailView() {
  const params = useParams<{ company_id: string }>();
  const company_id = params.company_id;
  const router = useRouter();
  const actor = use_actor();
  const { can } = use_permissions();

  const [company, set_company] = useState<Company | null>(null);
  const [branches, set_branches] = useState<Branch[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [not_found, set_not_found] = useState(false);
  const [reload_key, set_reload_key] = useState(0);

  const [is_edit_open, set_edit_open] = useState(false);
  const [is_archive_open, set_archive_open] = useState(false);

  const can_update = can('enterprise.companies.update');
  const can_archive = can('enterprise.companies.archive');
  const can_restore = can('enterprise.companies.restore');
  const can_view_branches = can('enterprise.branches.view');

  const load = useCallback(() => {
    set_loading(true);
    Promise.all([
      company_service.get(company_id),
      branch_service.list({ filters: { company_id }, status: 'all', page_size: 100 }),
    ])
      .then(([found, branch_page]) => {
        if (!found) {
          set_not_found(true);
        } else {
          set_company(found);
          set_branches(branch_page.items);
        }
        set_loading(false);
      })
      .catch(() => {
        set_not_found(true);
        set_loading(false);
      });
  }, [company_id]);

  useEffect(() => {
    load();
  }, [load, reload_key]);

  const refresh = () => set_reload_key((k) => k + 1);

  async function handle_edit(values: Parameters<typeof company_values_to_patch>[0]) {
    const result = await company_service.update(company_id, company_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Company updated', `${result.data.display_name} was saved.`);
      set_edit_open(false);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update company', result.error.message);
    return { ok: false, field_errors: result.error.field_errors };
  }

  async function handle_archive() {
    const result = await company_service.archive(company_id, actor);
    if (result.ok) {
      toast.success('Company archived', `${result.data.display_name} was archived.`);
      refresh();
    } else {
      toast.error('Cannot archive company', result.error.message);
    }
    set_archive_open(false);
  }

  async function handle_restore() {
    const result = await company_service.restore(company_id);
    if (result.ok) {
      toast.success('Company restored', `${result.data.display_name} is active again.`);
      refresh();
    } else {
      toast.error('Could not restore company', result.error.message);
    }
  }

  if (is_loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (not_found || !company) {
    return (
      <ErrorState
        title="Company not found"
        description="This company may have been removed or the link is incorrect."
        action={
          <Button variant="secondary" onClick={() => router.push('/enterprise/companies')}>
            Back to companies
          </Button>
        }
      />
    );
  }

  const blocking_branches = company_service.active_branch_count(company.id);

  const identity_items: DescriptionItem[] = [
    { term: 'Code', value: <span data-ltr-field>{company.code}</span> },
    { term: 'Legal name', value: company.legal_name },
    { term: 'Display name', value: company.display_name },
    { term: 'Company type', value: company.company_type, badge: inherited_badge(company, 'company_type') },
    { term: 'Country', value: country_name(company.country), badge: inherited_badge(company, 'country') },
    { term: 'Registration number', value: company.registration_number ?? '—' },
    { term: 'Tax number', value: company.tax_number ?? '—' },
    {
      term: 'Website',
      value: company.website ? (
        <a href={company.website} className="text-fg-link hover:underline" data-ltr-field>
          {company.website}
        </a>
      ) : (
        '—'
      ),
    },
  ];

  const contact_items: DescriptionItem[] = [
    { term: 'Business email', value: company.business_email ?? '—' },
    { term: 'Business phone', value: company.business_phone ?? '—' },
    { term: 'Address', value: format_address(company), full_width: true },
  ];

  const regional_items: DescriptionItem[] = [
    { term: 'Currency', value: company.regional.currency, badge: inherited_badge(company, 'regional') },
    { term: 'Timezone', value: company.regional.timezone },
    { term: 'Language', value: company.regional.default_language.toUpperCase() },
    { term: 'Direction', value: company.regional.ui_direction.toUpperCase() },
    { term: 'Date format', value: company.regional.date_format },
    { term: 'Created', value: format_date(company.created_at) },
  ];

  const branch_columns: Column<Branch>[] = [
    { key: 'code', header: 'Code', cell: (b) => <span data-ltr-field>{b.code}</span> },
    { key: 'name', header: 'Branch', cell: (b) => b.name },
    { key: 'branch_type', header: 'Type', cell: (b) => b.branch_type },
    { key: 'status', header: 'Status', cell: (b) => <StatusBadge status={b.status} /> },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: 'Enterprise', href: '/enterprise' },
              { label: 'Companies', href: '/enterprise/companies' },
              { label: company.display_name },
            ]}
          />
        }
        title={
          <span className="flex items-center gap-3">
            {company.display_name}
            <StatusBadge status={company.status} />
          </span>
        }
        description={company.legal_name}
        actions={
          <>
            {can_update ? (
              <Button variant="secondary" start_icon={<Pencil className="size-4" aria-hidden />} onClick={() => set_edit_open(true)}>
                Edit
              </Button>
            ) : null}
            {can_archive && company.status === 'active' ? (
              <Button
                variant="danger"
                start_icon={<Archive className="size-4" aria-hidden />}
                onClick={() => set_archive_open(true)}
                disabled={blocking_branches > 0}
                title={
                  blocking_branches > 0
                    ? `Blocked: ${blocking_branches} active branch(es). Archive or move them first.`
                    : undefined
                }
              >
                Archive
              </Button>
            ) : null}
            {can_restore && company.status === 'archived' ? (
              <Button variant="secondary" start_icon={<RotateCcw className="size-4" aria-hidden />} onClick={handle_restore}>
                Restore
              </Button>
            ) : null}
          </>
        }
      />

      {can_archive && company.status === 'active' && blocking_branches > 0 ? (
        <p className="rounded-md border border-warning-border bg-warning-subtle px-3 py-2 text-sm text-warning-text">
          This company has {blocking_branches} active branch(es), so it cannot be archived yet. Archive or move its
          branches first.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Legal identity</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList items={identity_items} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact & address</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList items={contact_items} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Regional settings</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionList items={regional_items} columns={3} />
            </CardContent>
          </Card>

          {can_view_branches ? (
            <Card>
              <div className="flex items-center justify-between border-b border-stroke-subtle px-5 py-4">
                <CardTitle>Branches</CardTitle>
                <Button variant="link" as_child>
                  <a href={`/enterprise/branches?company_id=${company.id}`}>View all</a>
                </Button>
              </div>
              <CardContent>
                <DataTable
                  columns={branch_columns}
                  rows={branches}
                  get_row_key={(b) => b.id}
                  onRowClick={(b) => router.push(`/enterprise/branches/${b.id}`)}
                  empty_title="No branches"
                  empty_description="This company has no branches yet."
                />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <Card className="h-fit">
          <div className="flex items-center gap-2 border-b border-stroke-subtle px-5 py-4">
            <Building2 className="size-4 text-fg-tertiary" aria-hidden />
            <CardTitle>Audit history</CardTitle>
          </div>
          <CardContent>
            <AuditTimeline resource_id={company.id} />
          </CardContent>
        </Card>
      </div>

      <Drawer
        open={is_edit_open}
        onOpenChange={set_edit_open}
        title="Edit company"
        description={company.display_name}
      >
        <CompanyForm
          default_values={company_defaults(company)}
          submit_label="Save changes"
          on_submit={handle_edit}
          on_cancel={() => set_edit_open(false)}
        />
      </Drawer>

      <ConfirmationDialog
        open={is_archive_open}
        onOpenChange={set_archive_open}
        title="Archive company?"
        description={`${company.display_name} will be archived and hidden from active lists. You can restore it later.`}
        confirm_label="Archive"
        tone="danger"
        onConfirm={handle_archive}
      />
    </div>
  );
}
