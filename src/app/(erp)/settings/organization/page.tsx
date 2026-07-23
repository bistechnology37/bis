'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Organization } from '@/types';
import { organization_service } from '@/services';
import {
  COUNTRIES,
  INDUSTRIES,
  ORGANIZATION_TYPES,
} from '@/config/reference_data';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { SaveStatus, type SaveState } from '@/features/settings/save_status';
import { toast } from '@/state/toast_store';
import {
  organization_profile_schema,
  type OrganizationProfileValues,
} from '@/validation/settings';

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }));
const TYPE_OPTIONS = ORGANIZATION_TYPES.map((t) => ({ value: t, label: t }));
const INDUSTRY_OPTIONS = INDUSTRIES.map((i) => ({ value: i, label: i }));

function to_defaults(org: Organization): OrganizationProfileValues {
  return {
    name: org.name,
    legal_name: org.legal_name ?? '',
    organization_type: org.organization_type,
    industry: org.industry,
    country: org.country,
    website: org.website ?? '',
    tax_number: org.tax_number ?? '',
    registration_number: org.registration_number ?? '',
  };
}

export default function OrganizationSettingsPage() {
  const actor = use_actor();
  const { can } = use_permissions();
  const can_update = can('settings.organization.update');

  const [organization, set_organization] = useState<Organization | null>(null);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [save_state, set_save_state] = useState<SaveState>('idle');

  const form = useForm<OrganizationProfileValues>({
    resolver: zodResolver(organization_profile_schema),
    defaultValues: {
      name: '',
      legal_name: '',
      organization_type: '',
      industry: '',
      country: '',
      website: '',
      tax_number: '',
      registration_number: '',
    },
  });

  useEffect(() => {
    organization_service
      .current()
      .then((org) => {
        set_organization(org);
        form.reset(to_defaults(org));
        set_loading(false);
      })
      .catch(() => {
        set_error(true);
        set_loading(false);
      });
    // form is stable from react-hook-form
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const on_submit = form.handleSubmit(async (values) => {
    if (!organization) return;
    set_save_state('saving');
    const result = await organization_service.update(
      organization.id,
      {
        name: values.name,
        legal_name: values.legal_name || null,
        organization_type: values.organization_type,
        industry: values.industry,
        country: values.country,
        website: values.website || null,
        tax_number: values.tax_number || null,
        registration_number: values.registration_number || null,
      },
      { person_id: actor.person_id, name: actor.name },
    );
    if (result.ok) {
      set_organization(result.data);
      form.reset(to_defaults(result.data));
      set_save_state('saved');
      toast.success('Organization updated', 'Your organization profile has been saved.');
    } else {
      set_save_state('idle');
      toast.error('Could not save', result.error.message);
    }
  });

  return (
    <RequirePermission any_of={['settings.organization.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Organization profile"
          description="The legal and registration details for your top-level organization."
        />

        {is_loading ? (
          <div className="flex justify-center py-16">
            <Spinner label="Loading organization" />
          </div>
        ) : is_error || !organization ? (
          <ErrorState
            title="Could not load organization"
            description="Something went wrong while loading your organization. Please try again."
          />
        ) : (
          <form onSubmit={on_submit} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField label="Name" is_required error={form.formState.errors.name?.message}>
                    <TextInput
                      {...form.register('name')}
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.name)}
                    />
                  </FormField>
                  <FormField label="Legal name" error={form.formState.errors.legal_name?.message}>
                    <TextInput {...form.register('legal_name')} disabled={!can_update} />
                  </FormField>
                  <FormField
                    label="Type"
                    is_required
                    error={form.formState.errors.organization_type?.message}
                  >
                    <Select
                      {...form.register('organization_type')}
                      options={TYPE_OPTIONS}
                      placeholder="Select a type"
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.organization_type)}
                    />
                  </FormField>
                  <FormField
                    label="Industry"
                    is_required
                    error={form.formState.errors.industry?.message}
                  >
                    <Select
                      {...form.register('industry')}
                      options={INDUSTRY_OPTIONS}
                      placeholder="Select an industry"
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.industry)}
                    />
                  </FormField>
                  <FormField
                    label="Country"
                    is_required
                    error={form.formState.errors.country?.message}
                  >
                    <Select
                      {...form.register('country')}
                      options={COUNTRY_OPTIONS}
                      placeholder="Select a country"
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.country)}
                    />
                  </FormField>
                  <FormField label="Website" error={form.formState.errors.website?.message}>
                    <TextInput
                      {...form.register('website')}
                      placeholder="https://example.com"
                      disabled={!can_update}
                      is_ltr_field
                      has_error={Boolean(form.formState.errors.website)}
                    />
                  </FormField>
                  <FormField label="Tax number" error={form.formState.errors.tax_number?.message}>
                    <TextInput {...form.register('tax_number')} disabled={!can_update} is_ltr_field />
                  </FormField>
                  <FormField
                    label="Registration number"
                    error={form.formState.errors.registration_number?.message}
                  >
                    <TextInput
                      {...form.register('registration_number')}
                      disabled={!can_update}
                      is_ltr_field
                    />
                  </FormField>
                </div>
              </CardContent>
              {can_update ? (
                <div className="flex items-center justify-end gap-3 border-t border-stroke-subtle px-5 py-4">
                  <SaveStatus state={save_state} />
                  <Button type="submit" is_loading={save_state === 'saving'}>
                    Save changes
                  </Button>
                </div>
              ) : null}
            </Card>
          </form>
        )}
      </div>
    </RequirePermission>
  );
}
