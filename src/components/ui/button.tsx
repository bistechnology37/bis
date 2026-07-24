'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-active border border-transparent',
  secondary:
    'bg-surface text-fg border border-stroke hover:bg-surface-hover active:bg-surface-active',
  outline:
    'bg-transparent text-brand-text border border-brand-border hover:bg-brand-subtle active:bg-brand-subtle-hover',
  ghost: 'bg-transparent text-fg border border-transparent hover:bg-surface-hover active:bg-surface-active',
  danger: 'bg-danger text-on-brand hover:bg-danger-hover active:bg-danger-active border border-transparent',
  link: 'bg-transparent text-fg-link hover:text-fg-link-hover underline-offset-4 hover:underline border-0 p-0 h-auto',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-[var(--control-height-sm)] px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-[var(--control-height-md)] px-3.5 text-base gap-2 rounded-md',
  lg: 'h-[var(--control-height-lg)] px-4 text-base gap-2 rounded-lg',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  is_loading?: boolean;
  is_full_width?: boolean;
  start_icon?: ReactNode;
  end_icon?: ReactNode;
  as_child?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    is_loading = false,
    is_full_width = false,
    start_icon,
    end_icon,
    as_child = false,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  const Comp = as_child ? Slot : 'button';
  const is_disabled = disabled || is_loading;

  return (
    <Comp
      ref={ref}
      // Slot forwards a single child, so button-only props (type/disabled)
      // are omitted when rendering as a child element.
      {...(as_child ? {} : { type, disabled: is_disabled })}
      aria-busy={is_loading || undefined}
      className={cn(
        'relative inline-flex select-none items-center justify-center whitespace-nowrap transition-colors',
        // Approved kit: buttons use the condensed heading face; links stay body.
        variant === 'link' ? 'font-medium' : 'font-heading',
        'focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60',
        variant !== 'link' && SIZES[size],
        VARIANTS[variant],
        is_full_width && 'w-full',
        className,
      )}
      {...props}
    >
      {/* Slot requires a single child, so in as_child mode we forward only
          children — callers place any icon inside the child element. */}
      {as_child ? (
        children
      ) : (
        <>
          {is_loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : start_icon}
          {children}
          {!is_loading && end_icon}
        </>
      )}
    </Comp>
  );
});
