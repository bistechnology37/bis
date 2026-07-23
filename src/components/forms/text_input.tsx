'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { use_field_aria } from './form_field';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  start_adornment?: ReactNode;
  end_adornment?: ReactNode;
  has_error?: boolean;
  // Force LTR rendering for emails / codes / numbers inside RTL layouts.
  is_ltr_field?: boolean;
}

export const INPUT_BASE =
  'h-[var(--control-height-lg)] w-full rounded-md border bg-input px-3 text-base text-input-text placeholder:text-input-placeholder transition-colors disabled:cursor-not-allowed disabled:bg-input-disabled disabled:text-fg-disabled';

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { start_adornment, end_adornment, has_error, is_ltr_field, className, ...props },
  ref,
) {
  const aria = use_field_aria(props);
  const invalid = has_error || aria['aria-invalid'] === true;

  const input = (
    <input
      ref={ref}
      {...aria}
      {...props}
      {...(is_ltr_field ? { 'data-ltr-field': '' } : {})}
      className={cn(
        INPUT_BASE,
        invalid
          ? 'border-input-border-error focus-visible:shadow-[var(--focus-ring-error)]'
          : 'border-input-border hover:border-input-border-hover focus-visible:border-input-border-focus',
        'focus-visible:outline-none',
        (start_adornment || end_adornment) && 'px-0',
        className,
      )}
    />
  );

  if (!start_adornment && !end_adornment) return input;

  return (
    <div
      className={cn(
        'flex h-[var(--control-height-lg)] w-full items-center gap-2 rounded-md border bg-input px-3 transition-colors focus-within:outline-none',
        invalid
          ? 'border-input-border-error focus-within:shadow-[var(--focus-ring-error)]'
          : 'border-input-border hover:border-input-border-hover focus-within:border-input-border-focus',
      )}
    >
      {start_adornment ? <span className="shrink-0 text-fg-tertiary">{start_adornment}</span> : null}
      <input
        ref={ref}
        {...aria}
        {...props}
        {...(is_ltr_field ? { 'data-ltr-field': '' } : {})}
        className={cn(
          'h-full w-full border-0 bg-transparent p-0 text-base text-input-text placeholder:text-input-placeholder focus-visible:outline-none',
          className,
        )}
      />
      {end_adornment ? <span className="shrink-0 text-fg-tertiary">{end_adornment}</span> : null}
    </div>
  );
});
