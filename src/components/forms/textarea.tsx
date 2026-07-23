'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { use_field_aria } from './form_field';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  has_error?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { has_error, className, rows = 4, ...props },
  ref,
) {
  const aria = use_field_aria(props);
  const invalid = has_error || aria['aria-invalid'] === true;
  return (
    <textarea
      ref={ref}
      rows={rows}
      {...aria}
      {...props}
      className={cn(
        'w-full rounded-md border bg-input p-3 text-base text-input-text placeholder:text-input-placeholder transition-colors focus-visible:outline-none disabled:bg-input-disabled',
        invalid
          ? 'border-input-border-error focus-visible:shadow-[var(--focus-ring-error)]'
          : 'border-input-border hover:border-input-border-hover focus-visible:border-input-border-focus',
        className,
      )}
    />
  );
});

export function CharacterCounter({ value, max }: { value: string; max: number }) {
  const count = value?.length ?? 0;
  const over = count > max;
  return (
    <span className={cn('text-xs tabular-nums', over ? 'text-danger-text' : 'text-fg-tertiary')}>
      {count} / {max}
    </span>
  );
}
