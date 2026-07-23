'use client';

import { Check, Circle } from 'lucide-react';
import { evaluate_password } from '@/config/password_policy';
import { cn } from '@/lib/cn';

// Renders live rule feedback from the dynamic policy config.
export function PasswordPolicyHints({ value }: { value: string }) {
  const { results, met, total } = evaluate_password(value);
  const strength = total === 0 ? 0 : Math.round((met / total) * 100);

  return (
    <div className="rounded-md border border-stroke-subtle bg-surface-subtle p-3">
      <div className="mb-2 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
          <div
            className={cn(
              'h-full rounded-full transition-[width]',
              strength >= 80 ? 'bg-success' : strength >= 40 ? 'bg-warning' : 'bg-danger',
            )}
            style={{ width: `${strength}%` }}
          />
        </div>
        <span className="text-xs text-fg-tertiary tabular-nums">{met}/{total}</span>
      </div>
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {results.map((r) => (
          <li key={r.key} className={cn('flex items-center gap-1.5 text-xs', r.is_met ? 'text-success-text' : 'text-fg-tertiary')}>
            {r.is_met ? <Check className="size-3.5" aria-hidden /> : <Circle className="size-3 opacity-50" aria-hidden />}
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
