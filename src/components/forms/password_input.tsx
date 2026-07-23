'use client';

import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { use_field_aria } from './form_field';
import { INPUT_BASE } from './text_input';

export interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
  has_error?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { has_error, className, ...props },
  ref,
) {
  const [is_visible, set_visible] = useState(false);
  const aria = use_field_aria(props);
  const invalid = has_error || aria['aria-invalid'] === true;

  return (
    <div className="relative">
      <input
        ref={ref}
        type={is_visible ? 'text' : 'password'}
        {...aria}
        {...props}
        className={cn(
          INPUT_BASE,
          'pe-11',
          invalid
            ? 'border-input-border-error focus-visible:shadow-[var(--focus-ring-error)]'
            : 'border-input-border hover:border-input-border-hover focus-visible:border-input-border-focus',
          'focus-visible:outline-none',
          className,
        )}
      />
      <button
        type="button"
        onClick={() => set_visible((v) => !v)}
        aria-label={is_visible ? 'Hide password' : 'Show password'}
        aria-pressed={is_visible}
        className="absolute inset-y-0 end-0 flex items-center pe-3 text-fg-tertiary hover:text-fg"
        tabIndex={-1}
      >
        {is_visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
});
