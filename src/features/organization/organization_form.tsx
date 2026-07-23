'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { COUNTRIES, ORGANIZATION_TYPES, INDUSTRIES } from '@/config/reference_data';
import { organization_schema, type OrganizationFormValues } from '@/validation/enterprise';

export interface OrganizationFormProps {
  default_values: OrganizationFormValues;
  on_submit: (values: OrganizationFormValues) => Promise<{ ok: boolean }>;
  on_cancel: () => void;
}

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }));
const ORG_TYPE_OPTIONS = ORGANIZATION_TYPES.map((t) => ({ value: t, label: t }));
const INDUSTRY_OPTIONS = INDUSTRIES.map((t) => ({ value: t, label: t }));

export function OrganizationForm({ default_values, on_submit, on_cancel }: OrganizationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OrganizationFormValues>({
    resolver: zodResolver(organization_schema),
    defaultValues: default_values,
  });

  return (
    <form onSubmit={handleSubmit((v) => on_submit(v))} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Name" is_required error={errors.name?.message}>
          <TextInput {...register('name')} placeholder="MMC Group" />
        </FormField>
        <FormField label="Legal name" error={errors.legal_name?.message}>
          <TextInput {...register('legal_name')} placeholder="MMC Holding Group" />
        </FormField>
        <FormField label="Organization type" is_required error={errors.organization_type?.message}>
          <Select options={ORG_TYPE_OPTIONS} placeholder="Select a type" {...register('organization_type')} />
        </FormField>
        <FormField label="Industry" is_required error={errors.industry?.message}>
          <Select options={INDUSTRY_OPTIONS} placeholder="Select an industry" {...register('industry')} />
        </FormField>
        <FormField label="Country" is_required error={errors.country?.message}>
          <Select options={COUNTRY_OPTIONS} placeholder="Select a country" {...register('country')} />
        </FormField>
        <FormField label="Website" error={errors.website?.message}>
          <TextInput {...register('website')} is_ltr_field placeholder="https://example.com" />
        </FormField>
        <FormField label="Tax number" error={errors.tax_number?.message}>
          <TextInput {...register('tax_number')} is_ltr_field placeholder="100234567800003" />
        </FormField>
        <FormField label="Registration number" error={errors.registration_number?.message}>
          <TextInput {...register('registration_number')} is_ltr_field placeholder="CN-1029384" />
        </FormField>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-stroke-subtle pt-4">
        <Button variant="secondary" onClick={on_cancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" is_loading={isSubmitting}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
