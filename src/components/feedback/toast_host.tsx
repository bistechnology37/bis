'use client';

import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { use_toast_store, type ToastKind } from '@/state/toast_store';
import { cn } from '@/lib/cn';

const ICONS: Record<ToastKind, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
};

const ACCENT: Record<ToastKind, string> = {
  info: 'text-info-icon',
  success: 'text-success-icon',
  warning: 'text-warning-icon',
  danger: 'text-danger-icon',
};

// Fixed, screen-reader-announced toast region anchored to the inline-end.
export function ToastHost() {
  const toasts = use_toast_store((s) => s.toasts);
  const dismiss = use_toast_store((s) => s.dismiss);

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed bottom-4 end-4 z-[1600] flex w-[min(92vw,380px)] flex-col gap-2"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.kind];
        return (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-stroke bg-surface-overlay p-3 shadow-e3"
          >
            <Icon className={cn('mt-0.5 size-5 shrink-0', ACCENT[t.kind])} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-fg">{t.title}</p>
              {t.description ? (
                <p className="mt-0.5 text-sm text-fg-secondary">{t.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded-sm p-0.5 text-fg-tertiary hover:text-fg"
              aria-label="Dismiss notification"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
