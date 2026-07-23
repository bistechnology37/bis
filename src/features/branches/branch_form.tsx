'use client';

import { useForm } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Company } from '@/types';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { Checkbox } from '@/components/forms/checkbox';
import { BRANCH_TYPES, TIMEZONES } from '@/config/reference_data';
import { branch_schema, type BranchFormValues } from '@/validation/enterprise';

export interface BranchFormSubmitResult {
  ok: boolean;
  field_errors?: Record<string, string>;
}

export interface BranchFormProps {
  default_values: BranchFormValues;
  submit_label: string;
  // Active companies selectable as the parent. Locked on edit.
  companies: Company[];
  is_parent_locked?: boolean;
  on_submit: (values: BranchFormValues) => Promise<BranchFormSubmitResult>;
  on_cancel: () => void;
}

const BRANCH_TYPE_OPTIONS = BRANCH_TYPES.map((t) => ({ value: t, label: t }));
const TIMEZONE_OPTIONS = TIMEZONES.map((t) => ({ value: t, label: t }));

export function BranchForm({
  default_values,
  submit_label,
  companies,
  is_parent_locked = false,
  on_submit,
  on_cancel,
}: BranchFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BranchFormValues>({
    resolver: zodResolver(branch_schema),
    defaultValues: default_values,
  });

  const company_options = companies.map((c) => ({ value: c.id, label: `${c.display_name} · ${c.code}` }));

  async function submit(values: BranchFormValues) {
    const result = await on_submit(values);
    if (!result.ok && result.field_errors) {
      for (const [field, message] of Object.entries(result.field_errors)) {
        setError(field as keyof BranchFormValues, { type: 'server', message });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Parent company"
          is_required
          error={errors.company_id?.message}
          className="sm:col-span-2"
          description={is_parent_locked ? 'The parent company cannot be changed after creation.' : undefined}
        >
          <Select
            options={company_options}
            placeholder="Select a company"
            disabled={is_parent_locked}
            {...register('company_id')}
          />
        </FormField>
        <FormField label="Branch name" is_required error={errors.name?.message}>
          <TextInput {...register('name')} placeholder="Dubai Main Branch" />
        </FormField>
        <FormField label="Branch type" is_required error={errors.branch_type?.message}>
          <Select options={BRANCH_TYPE_OPTIONS} placeholder="Select a type" {...register('branch_type')} />
        </FormField>
        <FormField label="Timezone" is_required error={errors.timezone?.message}>
          <Select options={TIMEZONE_OPTIONS} placeholder="Select a timezone" {...register('timezone')} />
        </FormField>
        <FormField label="Business phone" error={errors.business_phone?.message}>
          <TextInput {...register('business_phone')} is_ltr_field placeholder="+971 4 000 0000" />
        </FormField>
        <FormField label="Business email" error={errors.business_email?.message} className="sm:col-span-2">
          <TextInput {...register('business_email')} type="email" is_ltr_field placeholder="branch@example.com" />
        </FormField>
        <div className="sm:col-span-2">
          <Controller
            control={control}
            name="is_head_office"
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
                label="This is the head office"
                description="Marks the branch as the company's primary registered office."
              />
            )}
          />
        </div>
      </div>

      <fieldset className="grid grid-cols-1 gap-4 border-t border-stroke-subtle pt-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-medium text-fg">Address</legend>
        <FormField label="Address line 1" error={errors.address_line1?.message}>
          <TextInput {...register('address_line1')} placeholder="Dubai District" />
        </FormField>
        <FormField label="Address line 2" error={errors.address_line2?.message}>
          <TextInput {...register('address_line2')} />
        </FormField>
        <FormField label="City" error={errors.address_city?.message}>
          <TextInput {...register('address_city')} placeholder="Dubai" />
        </FormField>
        <FormField label="State" error={errors.address_state?.message}>
          <TextInput {...register('address_state')} placeholder="Dubai" />
        </FormField>
        <FormField label="Postal code" error={errors.address_postal_code?.message}>
          <TextInput {...register('address_postal_code')} is_ltr_field placeholder="00000" />
        </FormField>
        <FormField label="Country" error={errors.address_country?.message}>
          <TextInput {...register('address_country')} is_ltr_field placeholder="AE" />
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
