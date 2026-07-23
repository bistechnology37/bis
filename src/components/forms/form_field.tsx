'use client';

import { createContext, useContext, useId, type AriaAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface FieldContextValue {
  field_id: string;
  description_id: string;
  error_id: string;
  is_invalid: boolean;
  is_required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

// Consumed by input components to auto-wire id + aria-describedby + invalid.
export function use_field(): Partial<FieldContextValue> {
  return useContext(FieldContext) ?? {};
}

export interface FormFieldProps {
  label: string;
  children: ReactNode;
  description?: string;
  error?: string;
  is_required?: boolean;
  hint?: ReactNode;
  className?: string;
  // Render the label visually hidden (still available to screen readers).
  hide_label?: boolean;
}

export function RequiredIndicator() {
  return (
    <span className="text-input-required" aria-hidden>
      {' '}
      *
    </span>
  );
}

export function FormField({
  label,
  children,
  description,
  error,
  is_required = false,
  hint,
  className,
  hide_label = false,
}: FormFieldProps) {
  const base = useId();
  const ctx: FieldContextValue = {
    field_id: `${base}-field`,
    description_id: `${base}-desc`,
    error_id: `${base}-err`,
    is_invalid: Boolean(error),
    is_required,
  };

  return (
    <FieldContext.Provider value={ctx}>
      <div className={cn('flex flex-col gap-1.5', className)}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={ctx.field_id}
            className={cn('text-sm font-medium text-fg', hide_label && 'sr-only')}
          >
            {label}
            {is_required ? <RequiredIndicator /> : null}
          </label>
          {hint ? <span className="text-xs text-fg-tertiary">{hint}</span> : null}
        </div>
        {description ? (
          <p id={ctx.description_id} className="text-xs text-fg-secondary">
            {description}
          </p>
        ) : null}
        {children}
        {error ? (
          <p id={ctx.error_id} role="alert" className="text-xs font-medium text-danger-text">
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

// Shared aria wiring for controls placed inside a FormField.
export function use_field_aria(props: {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: AriaAttributes['aria-invalid'];
}) {
  const ctx = use_field();
  const described_by =
    [ctx.description_id, ctx.is_invalid ? ctx.error_id : undefined, props['aria-describedby']]
      .filter(Boolean)
      .join(' ') || undefined;
  return {
    id: props.id ?? ctx.field_id,
    'aria-describedby': described_by,
    'aria-invalid': props['aria-invalid'] ?? ctx.is_invalid ?? undefined,
    'aria-required': ctx.is_required || undefined,
  };
}
