'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Company } from '@/types';
import { company_service } from '@/services';
import { COMPANY_TYPES, COUNTRIES } from '@/config/reference_data';
import { use_actor, use_permissions } from '@/permissions/use_permissions';
import { use_session_store } from '@/state/session_store';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { Spinner } from '@/components/feedback/spinner';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { SaveStatus, type SaveState } from '@/features/settings/save_status';
import { toast } from '@/state/toast_store';
import { company_profile_schema, type CompanyProfileValues } from '@/validation/settings';

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }));
const TYPE_OPTIONS = COMPANY_TYPES.map((t) => ({ value: t, label: t }));

function to_defaults(company: Company): CompanyProfileValues {
  return {
    display_name: company.display_name,
    legal_name: company.legal_name,
    company_type: company.company_type,
    country: company.country,
    website: company.website ?? '',
    tax_number: company.tax_number ?? '',
    registration_number: company.registration_number ?? '',
    business_email: company.business_email ?? '',
    business_phone: company.business_phone ?? '',
  };
}

export default function CompanySettingsPage() {
  const actor = use_actor();
  const { can } = use_permissions();
  const can_update = can('settings.company.update');
  const active_company_id = use_session_store((s) => s.session?.active_context.company_id ?? null);

  const [company, set_company] = useState<Company | null>(null);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [is_empty, set_empty] = useState(false);
  const [save_state, set_save_state] = useState<SaveState>('idle');

  const form = useForm<CompanyProfileValues>({
    resolver: zodResolver(company_profile_schema),
    defaultValues: {
      display_name: '',
      legal_name: '',
      company_type: '',
      country: '',
      website: '',
      tax_number: '',
      registration_number: '',
      business_email: '',
      business_phone: '',
    },
  });

  useEffect(() => {
    async function load() {
      try {
        // Prefer the company in the active session context; otherwise the first.
        let resolved: Company | null = null;
        if (active_company_id) {
          resolved = await company_service.get(active_company_id);
        }
        if (!resolved) {
          const page = await company_service.list({ page_size: 1 });
          resolved = page.items[0] ?? null;
        }
        if (!resolved) {
          set_empty(true);
          set_loading(false);
          return;
        }
        set_company(resolved);
        form.reset(to_defaults(resolved));
        set_loading(false);
      } catch {
        set_error(true);
        set_loading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active_company_id]);

  const on_submit = form.handleSubmit(async (values) => {
    if (!company) return;
    set_save_state('saving');
    const result = await company_service.update(
      company.id,
      {
        display_name: values.display_name,
        legal_name: values.legal_name,
        company_type: values.company_type,
        country: values.country,
        website: values.website || null,
        tax_number: values.tax_number || null,
        registration_number: values.registration_number || null,
        business_email: values.business_email || null,
        business_phone: values.business_phone || null,
      },
      { person_id: actor.person_id, name: actor.name },
    );
    if (result.ok) {
      set_company(result.data);
      form.reset(to_defaults(result.data));
      set_save_state('saved');
      toast.success('Company updated', 'The company profile has been saved.');
    } else {
      set_save_state('idle');
      toast.error('Could not save', result.error.message);
    }
  });

  return (
    <RequirePermission any_of={['settings.company.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Company profile"
          description="Edit the profile of the company you are currently working in."
          actions={
            company ? (
              <Badge tone="neutral" with_dot>
                <span data-ltr-field>{company.code}</span>
              </Badge>
            ) : undefined
          }
        />

        {is_loading ? (
          <div className="flex justify-center py-16">
            <Spinner label="Loading company" />
          </div>
        ) : is_empty ? (
          <EmptyState
            title="No company available"
            description="There are no companies in your organization to edit yet."
          />
        ) : is_error || !company ? (
          <ErrorState
            title="Could not load company"
            description="Something went wrong while loading the company. Please try again."
          />
        ) : (
          <form onSubmit={on_submit} noValidate>
            <Card>
              <CardHeader>
                <CardTitle>{company.display_name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField
                    label="Display name"
                    is_required
                    error={form.formState.errors.display_name?.message}
                  >
                    <TextInput
                      {...form.register('display_name')}
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.display_name)}
                    />
                  </FormField>
                  <FormField
                    label="Legal name"
                    is_required
                    error={form.formState.errors.legal_name?.message}
                  >
                    <TextInput
                      {...form.register('legal_name')}
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.legal_name)}
                    />
                  </FormField>
                  <FormField
                    label="Type"
                    is_required
                    error={form.formState.errors.company_type?.message}
                  >
                    <Select
                      {...form.register('company_type')}
                      options={TYPE_OPTIONS}
                      placeholder="Select a type"
                      disabled={!can_update}
                      has_error={Boolean(form.formState.errors.company_type)}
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
                  <FormField label="Business email" error={form.formState.errors.business_email?.message}>
                    <TextInput
                      {...form.register('business_email')}
                      type="email"
                      disabled={!can_update}
                      is_ltr_field
                      has_error={Boolean(form.formState.errors.business_email)}
                    />
                  </FormField>
                  <FormField label="Business phone" error={form.formState.errors.business_phone?.message}>
                    <TextInput {...form.register('business_phone')} disabled={!can_update} is_ltr_field />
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
