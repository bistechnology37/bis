'use client';

import { forwardRef, type ReactNode } from 'react';
import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface CheckboxProps
  extends Omit<RadixCheckbox.CheckboxProps, 'onCheckedChange'> {
  label?: ReactNode;
  description?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { label, description, className, id, onCheckedChange, ...props },
  ref,
) {
  const box = (
    <RadixCheckbox.Root
      ref={ref}
      id={id}
      onCheckedChange={(v) => onCheckedChange?.(v === true)}
      className={cn(
        'flex size-[var(--checkbox-size)] shrink-0 items-center justify-center rounded-[4px] border border-input-border bg-input transition-colors',
        'data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand',
        'focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-60',
        className,
      )}
      {...props}
    >
      <RadixCheckbox.Indicator className="text-on-brand">
        {props.checked === 'indeterminate' ? (
          <Minus className="size-3.5" aria-hidden />
        ) : (
          <Check className="size-3.5" aria-hidden />
        )}
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );

  if (!label && !description) return box;

  return (
    <div className="flex items-start gap-2.5">
      {box}
      <div className="grid gap-0.5 leading-tight">
        {label ? (
          <label htmlFor={id} className="cursor-pointer text-sm text-fg">
            {label}
          </label>
        ) : null}
        {description ? <p className="text-xs text-fg-secondary">{description}</p> : null}
      </div>
    </div>
  );
});
