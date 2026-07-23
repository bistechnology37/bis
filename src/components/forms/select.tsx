'use client';

import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { use_field_aria } from './form_field';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  placeholder?: string;
  has_error?: boolean;
}

// Native select styled with tokens — reliable, accessible, mobile-friendly
// (opens the platform sheet on mobile). Chevron flips correctly in RTL.
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, placeholder, has_error, className, ...props },
  ref,
) {
  const aria = use_field_aria(props);
  const invalid = has_error || aria['aria-invalid'] === true;
  return (
    <div className="relative">
      <select
        ref={ref}
        {...aria}
        {...props}
        className={cn(
          'h-[var(--control-height-lg)] w-full appearance-none rounded-md border bg-input pe-9 ps-3 text-base text-input-text transition-colors focus-visible:outline-none disabled:bg-input-disabled',
          invalid
            ? 'border-input-border-error focus-visible:shadow-[var(--focus-ring-error)]'
            : 'border-input-border hover:border-input-border-hover focus-visible:border-input-border-focus',
          !props.value && placeholder ? 'text-input-placeholder' : '',
          className,
        )}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-fg-tertiary"
        aria-hidden
      />
    </div>
  );
});
