'use client';

import { forwardRef, type ReactNode } from 'react';
import * as RadixSwitch from '@radix-ui/react-switch';
import { cn } from '@/lib/cn';

export interface SwitchProps extends Omit<RadixSwitch.SwitchProps, 'onCheckedChange'> {
  label?: ReactNode;
  description?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { label, description, className, id, onCheckedChange, ...props },
  ref,
) {
  const control = (
    <RadixSwitch.Root
      ref={ref}
      id={id}
      onCheckedChange={onCheckedChange}
      className={cn(
        'relative inline-flex h-[var(--switch-height)] w-[var(--switch-width)] shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-surface-active transition-colors',
        'data-[state=checked]:bg-accent focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-60',
        className,
      )}
      {...props}
    >
      <RadixSwitch.Thumb className="pointer-events-none block size-[var(--switch-thumb)] translate-x-0.5 rounded-full bg-surface shadow-e1 transition-transform data-[state=checked]:translate-x-[18px] rtl:data-[state=checked]:-translate-x-[18px]" />
    </RadixSwitch.Root>
  );

  if (!label && !description) return control;

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="grid gap-0.5">
        {label ? (
          <label htmlFor={id} className="cursor-pointer text-sm font-medium text-fg">
            {label}
          </label>
        ) : null}
        {description ? <p className="text-xs text-fg-secondary">{description}</p> : null}
      </div>
      {control}
    </div>
  );
});
