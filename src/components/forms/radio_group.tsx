'use client';

import * as RadixRadio from '@radix-ui/react-radio-group';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: RadioOption[];
  name?: string;
  // "card" renders each option as a selectable panel (used in onboarding).
  variant?: 'inline' | 'card';
  className?: string;
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  options,
  name,
  variant = 'inline',
  className,
}: RadioGroupProps) {
  return (
    <RadixRadio.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      name={name}
      className={cn(variant === 'card' ? 'grid gap-3' : 'flex flex-col gap-2.5', className)}
    >
      {options.map((o) => {
        const dot = (
          <RadixRadio.Item
            value={o.value}
            disabled={o.disabled}
            id={`${name}-${o.value}`}
            className={cn(
              'flex size-[var(--radio-size)] shrink-0 items-center justify-center rounded-full border border-input-border bg-input',
              'data-[state=checked]:border-brand focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-60',
            )}
          >
            <RadixRadio.Indicator className="size-2.5 rounded-full bg-brand" />
          </RadixRadio.Item>
        );

        if (variant === 'card') {
          return (
            <label
              key={o.value}
              htmlFor={`${name}-${o.value}`}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors',
                value === o.value
                  ? 'border-brand-border bg-brand-subtle'
                  : 'border-stroke bg-surface hover:bg-surface-hover',
              )}
            >
              <span className="mt-0.5">{dot}</span>
              <span className="grid gap-0.5">
                <span className="text-sm font-medium text-fg">{o.label}</span>
                {o.description ? (
                  <span className="text-xs text-fg-secondary">{o.description}</span>
                ) : null}
              </span>
            </label>
          );
        }

        return (
          <div key={o.value} className="flex items-start gap-2.5">
            {dot}
            <label htmlFor={`${name}-${o.value}`} className="cursor-pointer text-sm text-fg">
              {o.label}
            </label>
          </div>
        );
      })}
    </RadixRadio.Root>
  );
}
