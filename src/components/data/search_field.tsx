'use client';

import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  label?: string;
}

export function SearchField({ value, onChange, placeholder = 'Search…', className, label = 'Search' }: SearchFieldProps) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-fg-tertiary" aria-hidden />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[var(--control-height-md)] w-full rounded-lg border border-input-border bg-input ps-9 pe-8 text-base text-input-text placeholder:text-input-placeholder focus-visible:border-input-border-focus focus-visible:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute inset-y-0 end-2 my-auto flex size-5 items-center justify-center rounded-sm text-fg-tertiary hover:text-fg"
        >
          <X className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
