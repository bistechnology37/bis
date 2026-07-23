import type { ReactNode } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/card';

export interface MetricCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  hint?: string;
  trend?: { direction: 'up' | 'down'; value: string; is_positive?: boolean };
  footer?: ReactNode;
}

export function MetricCard({ label, value, icon, hint, trend, footer }: MetricCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">{label}</p>
          <p className="mt-2 text-3xl font-semibold leading-none tracking-tight text-fg tabular-nums">
            {value}
          </p>
        </div>
        {icon ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-subtle text-brand-text ring-1 ring-inset ring-brand-border">
            {icon}
          </span>
        ) : null}
      </div>
      {(hint || trend) && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          {trend ? (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-medium',
                trend.is_positive === false ? 'text-danger-text' : 'text-success-text',
              )}
            >
              {trend.direction === 'up' ? (
                <ArrowUpRight className="size-3.5" aria-hidden />
              ) : (
                <ArrowDownRight className="size-3.5" aria-hidden />
              )}
              {trend.value}
            </span>
          ) : null}
          {hint ? <span className="text-fg-tertiary">{hint}</span> : null}
        </div>
      )}
      {footer ? <div className="mt-3">{footer}</div> : null}
    </Card>
  );
}
