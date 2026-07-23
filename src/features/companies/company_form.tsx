'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { COUNTRIES, COMPANY_TYPES } from '@/config/reference_data';
import { company_schema, type CompanyFormValues } from '@/validation/enterprise';

export interface CompanyFormSubmitResult {
  ok: boolean;
  field_errors?: Record<string, string>;
}

export interface CompanyFormProps {
  default_values: CompanyFormValues;
  submit_label: string;
  on_submit: (values: CompanyFormValues) => Promise<CompanyFormSubmitResult>;
  on_cancel: () => void;
}

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }));
const COMPANY_TYPE_OPTIONS = COMPANY_TYPES.map((t) => ({ value: t, label: t }));

// Create/edit form for a company. The parent injects `on_submit` which performs
// the service call and returns any field-level errors to surface inline.
export function CompanyForm({ default_values, submit_label, on_submit, on_cancel }: CompanyFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(company_schema),
    defaultValues: default_values,
  });

  async function submit(values: CompanyFormValues) {
    const result = await on_submit(values);
    if (!result.ok && result.field_errors) {
      for (const [field, message] of Object.entries(result.field_errors)) {
        setError(field as keyof CompanyFormValues, { type: 'server', message });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Legal name" is_required error={errors.legal_name?.message}>
          <TextInput {...register('legal_name')} placeholder="MMC UAE LLC" />
        </FormField>
        <FormField label="Display name" is_required error={errors.display_name?.message}>
          <TextInput {...register('display_name')} placeholder="MMC UAE" />
        </FormField>
        <FormField label="Company type" is_required error={errors.company_type?.message}>
          <Select options={COMPANY_TYPE_OPTIONS} placeholder="Select a type" {...register('company_type')} />
        </FormField>
        <FormField label="Country" is_required error={errors.country?.message}>
          <Select options={COUNTRY_OPTIONS} placeholder="Select a country" {...register('country')} />
        </FormField>
        <FormField label="Registration number" error={errors.registration_number?.message}>
          <TextInput {...register('registration_number')} is_ltr_field placeholder="RC-CMP-0001" />
        </FormField>
        <FormField label="Tax number" error={errors.tax_number?.message}>
          <TextInput {...register('tax_number')} is_ltr_field placeholder="1002…00003" />
        </FormField>
        <FormField label="Business email" error={errors.business_email?.message}>
          <TextInput {...register('business_email')} type="email" is_ltr_field placeholder="info@example.com" />
        </FormField>
        <FormField label="Business phone" error={errors.business_phone?.message}>
          <TextInput {...register('business_phone')} is_ltr_field placeholder="+971 4 000 0000" />
        </FormField>
        <FormField label="Website" error={errors.website?.message} className="sm:col-span-2">
          <TextInput {...register('website')} is_ltr_field placeholder="https://example.com" />
        </FormField>
      </div>

      <fieldset className="grid grid-cols-1 gap-4 border-t border-stroke-subtle pt-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-medium text-fg">Registered address</legend>
        <FormField label="Address line 1" error={errors.address_line1?.message}>
          <TextInput {...register('address_line1')} placeholder="Business Bay" />
        </FormField>
        <FormField label="Address line 2" error={errors.address_line2?.message}>
          <TextInput {...register('address_line2')} />
        </FormField>
        <FormField label="City" error={errors.address_city?.message}>
          <TextInput {...register('address_city')} placeholder="Dubai" />
        </FormField>
        <FormField label="State / Emirate" error={errors.address_state?.message}>
          <TextInput {...register('address_state')} placeholder="Dubai" />
        </FormField>
        <FormField label="Postal code" error={errors.address_postal_code?.message}>
          <TextInput {...register('address_postal_code')} is_ltr_field placeholder="00000" />
        </FormField>
      </fieldset>

      <div className="flex items-center justify-end gap-3 border-t border-stroke-subtle pt-4">
        <Button variant="secondary" onClick={on_cancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" is_loading={isSubmitting}>
          {submit_label}
        </Button>
      </div>
    </form>
  );
}
