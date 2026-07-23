'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Building } from 'lucide-react';
import type { Organization } from '@/types';
import { organization_service } from '@/services';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { toast } from '@/state/toast_store';
import { find_country } from '@/config/reference_data';
import { format_date } from '@/localization/formatters';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status_badge';
import { Modal } from '@/components/ui/modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DescriptionList, type DescriptionItem } from '@/components/data/description_list';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { OrganizationForm } from '@/features/organization/organization_form';
import { organization_defaults, organization_values_to_patch } from '@/validation/enterprise';

function country_name(code: string): string {
  return find_country(code)?.name ?? code;
}

export default function OrganizationPage() {
  return (
    <RequirePermission any_of={['enterprise.organization.view']}>
      <OrganizationView />
    </RequirePermission>
  );
}

function OrganizationView() {
  const actor = use_actor();
  const { can } = use_permissions();
  const can_update = can('enterprise.organization.update');

  const [org, set_org] = useState<Organization | null>(null);
  const [is_loading, set_loading] = useState(true);
  const [has_error, set_error] = useState(false);
  const [reload_key, set_reload_key] = useState(0);
  const [is_edit_open, set_edit_open] = useState(false);

  const load = useCallback(() => {
    set_loading(true);
    set_error(false);
    organization_service
      .current()
      .then((found) => {
        set_org(found);
        set_loading(false);
      })
      .catch(() => {
        set_error(true);
        set_loading(false);
      });
  }, []);

  useEffect(() => {
    load();
  }, [load, reload_key]);

  const refresh = () => set_reload_key((k) => k + 1);

  async function handle_edit(values: Parameters<typeof organization_values_to_patch>[0]) {
    if (!org) return { ok: false };
    const result = await organization_service.update(org.id, organization_values_to_patch(values), actor);
    if (result.ok) {
      toast.success('Organization updated', `${result.data.name} was saved.`);
      set_edit_open(false);
      refresh();
      return { ok: true };
    }
    toast.error('Could not update organization', result.error.message);
    return { ok: false };
  }

  if (is_loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (has_error || !org) {
    return (
      <ErrorState
        title="Could not load organization"
        description="Something went wrong while loading the organization profile."
        action={<Button variant="secondary" onClick={refresh}>Try again</Button>}
      />
    );
  }

  const identity_items: DescriptionItem[] = [
    { term: 'Code', value: <span data-ltr-field>{org.code}</span> },
    { term: 'Name', value: org.name },
    { term: 'Legal name', value: org.legal_name ?? '—' },
    { term: 'Organization type', value: org.organization_type },
    { term: 'Industry', value: org.industry },
    { term: 'Country', value: country_name(org.country) },
    { term: 'Registration number', value: org.registration_number ?? '—' },
    { term: 'Tax number', value: org.tax_number ?? '—' },
    {
      term: 'Website',
      value: org.website ? (
        <a href={org.website} className="text-fg-link hover:underline" data-ltr-field>
          {org.website}
        </a>
      ) : (
        '—'
      ),
    },
    { term: 'Created', value: format_date(org.created_at) },
  ];

  const regional_items: DescriptionItem[] = [
    { term: 'Currency', value: org.regional.currency },
    { term: 'Timezone', value: org.regional.timezone },
    { term: 'Language', value: org.regional.default_language.toUpperCase() },
    { term: 'Direction', value: org.regional.ui_direction.toUpperCase() },
    { term: 'Date format', value: org.regional.date_format },
    { term: 'Time format', value: org.regional.time_format },
    { term: 'First day of week', value: org.regional.first_day_of_week },
    { term: 'Fiscal year start', value: `Month ${org.regional.fiscal_year_start_month}` },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={<Breadcrumbs items={[{ label: 'Enterprise', href: '/enterprise' }, { label: 'Organization' }]} />}
        title={
          <span className="flex items-center gap-3">
            {org.name}
            <StatusBadge status={org.status} />
          </span>
        }
        description="The top-level organization that owns every company in your group."
        actions={
          can_update ? (
            <Button variant="secondary" start_icon={<Pencil className="size-4" aria-hidden />} onClick={() => set_edit_open(true)}>
              Edit organization
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2 border-b border-stroke-subtle px-5 py-4">
            <Building className="size-4 text-fg-tertiary" aria-hidden />
            <CardTitle>Profile</CardTitle>
          </div>
          <CardContent>
            <DescriptionList items={identity_items} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Regional settings</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList items={regional_items} />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={is_edit_open}
        onOpenChange={set_edit_open}
        title="Edit organization"
        description="Update your organization's profile. Regional settings are managed separately."
        size="lg"
      >
        <OrganizationForm
          default_values={organization_defaults(org)}
          on_submit={handle_edit}
          on_cancel={() => set_edit_open(false)}
        />
      </Modal>
    </div>
  );
}
