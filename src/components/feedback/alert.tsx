import type { ReactNode } from 'react';
import { Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const CONFIG: Record<AlertTone, { icon: typeof Info; className: string; iconClass: string }> = {
  info: { icon: Info, className: 'bg-info-subtle border-info-border', iconClass: 'text-info-icon' },
  success: { icon: CheckCircle2, className: 'bg-success-subtle border-success-border', iconClass: 'text-success-icon' },
  warning: { icon: AlertTriangle, className: 'bg-warning-subtle border-warning-border', iconClass: 'text-warning-icon' },
  danger: { icon: XCircle, className: 'bg-danger-subtle border-danger-border', iconClass: 'text-danger-icon' },
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function Alert({ tone = 'info', title, children, actions, className }: AlertProps) {
  const { icon: Icon, className: toneClass, iconClass } = CONFIG[tone];
  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-lg border p-4', toneClass, className)}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', iconClass)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-semibold text-fg">{title}</p> : null}
        {children ? <div className="text-sm text-fg-secondary">{children}</div> : null}
        {actions ? <div className="mt-3 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
