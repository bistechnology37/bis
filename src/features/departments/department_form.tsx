'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Branch } from '@/types';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { DEPARTMENT_TYPES } from '@/config/reference_data';
import { department_schema, type DepartmentFormValues } from '@/validation/enterprise';

export interface DepartmentFormSubmitResult {
  ok: boolean;
  field_errors?: Record<string, string>;
}

export interface DepartmentFormProps {
  default_values: DepartmentFormValues;
  submit_label: string;
  // Active branches selectable as the parent. Locked on edit.
  branches: Branch[];
  is_parent_locked?: boolean;
  on_submit: (values: DepartmentFormValues) => Promise<DepartmentFormSubmitResult>;
  on_cancel: () => void;
}

const DEPARTMENT_TYPE_OPTIONS = DEPARTMENT_TYPES.map((t) => ({ value: t, label: t }));

export function DepartmentForm({
  default_values,
  submit_label,
  branches,
  is_parent_locked = false,
  on_submit,
  on_cancel,
}: DepartmentFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(department_schema),
    defaultValues: default_values,
  });

  const branch_options = branches.map((b) => ({ value: b.id, label: `${b.name} · ${b.code}` }));

  async function submit(values: DepartmentFormValues) {
    const result = await on_submit(values);
    if (!result.ok && result.field_errors) {
      for (const [field, message] of Object.entries(result.field_errors)) {
        setError(field as keyof DepartmentFormValues, { type: 'server', message });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4" noValidate>
      <FormField
        label="Parent branch"
        is_required
        error={errors.branch_id?.message}
        description={is_parent_locked ? 'The parent branch cannot be changed after creation.' : undefined}
      >
        <Select
          options={branch_options}
          placeholder="Select a branch"
          disabled={is_parent_locked}
          {...register('branch_id')}
        />
      </FormField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Department name" is_required error={errors.name?.message}>
          <TextInput {...register('name')} placeholder="Finance" />
        </FormField>
        <FormField label="Department type" is_required error={errors.department_type?.message}>
          <Select options={DEPARTMENT_TYPE_OPTIONS} placeholder="Select a type" {...register('department_type')} />
        </FormField>
        <FormField label="Cost center" error={errors.cost_center?.message} className="sm:col-span-2">
          <TextInput {...register('cost_center')} is_ltr_field placeholder="CC-100" />
        </FormField>
      </div>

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
