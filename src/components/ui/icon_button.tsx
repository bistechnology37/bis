'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { ButtonVariant, ButtonSize } from './button';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  // Required accessible name — icon-only controls must be labelled.
  label: string;
  icon: ReactNode;
  variant?: Extract<ButtonVariant, 'secondary' | 'ghost' | 'outline' | 'danger'>;
  size?: ButtonSize;
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'size-[var(--control-height-sm)]',
  md: 'size-[var(--control-height-md)]',
  lg: 'size-[var(--control-height-lg)]',
};

const VARIANTS: Record<NonNullable<IconButtonProps['variant']>, string> = {
  secondary: 'bg-surface text-fg border border-stroke hover:bg-surface-hover',
  ghost: 'bg-transparent text-fg-secondary border border-transparent hover:bg-surface-hover hover:text-fg',
  outline: 'bg-transparent text-brand-text border border-brand-border hover:bg-brand-subtle',
  danger: 'bg-transparent text-danger border border-transparent hover:bg-danger-subtle',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = 'ghost', size = 'md', className, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-md transition-colors',
        'focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60',
        SIZES[size],
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
});
