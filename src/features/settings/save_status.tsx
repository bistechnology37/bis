'use client';

import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type SaveState = 'idle' | 'saving' | 'saved';

// Small inline saving/saved indicator for settings forms. Deliberately built
// here (not a shared foundation component) so pages can show live feedback
// next to a Save button without pulling in anything that does not exist.
export function SaveStatus({
  state,
  saving_label = 'Saving…',
  saved_label = 'All changes saved',
  className,
}: {
  state: SaveState;
  saving_label?: string;
  saved_label?: string;
  className?: string;
}) {
  if (state === 'idle') return null;
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        state === 'saved' ? 'text-success-text' : 'text-fg-secondary',
        className,
      )}
    >
      {state === 'saving' ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden />
          {saving_label}
        </>
      ) : (
        <>
          <Check className="size-3.5" aria-hidden />
          {saved_label}
        </>
      )}
    </span>
  );
}
