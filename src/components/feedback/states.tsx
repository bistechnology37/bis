import type { ReactNode } from 'react';
import { Inbox, AlertOctagon, ShieldAlert, WifiOff } from 'lucide-react';
import { cn } from '@/lib/cn';

interface StateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: 'neutral' | 'danger';
}

// Generic centred state block reused by empty / error / access-denied views.
function StateBlock({ title, description, icon, action, className, tone = 'neutral' }: StateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-stroke px-6 py-12 text-center',
        className,
      )}
    >
      <div
        className={cn(
          'mb-4 flex size-12 items-center justify-center rounded-full',
          tone === 'danger' ? 'bg-danger-subtle text-danger-icon' : 'bg-surface-sunken text-fg-tertiary',
        )}
      >
        {icon}
      </div>
      <p className="text-md font-semibold text-fg">{title}</p>
      {description ? <p className="mt-1 max-w-md text-sm text-fg-secondary">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function EmptyState(props: Omit<StateProps, 'icon' | 'tone'> & { icon?: ReactNode }) {
  return <StateBlock {...props} icon={props.icon ?? <Inbox className="size-6" aria-hidden />} />;
}

export function ErrorState(props: Omit<StateProps, 'icon' | 'tone'>) {
  return (
    <StateBlock {...props} tone="danger" icon={<AlertOctagon className="size-6" aria-hidden />} />
  );
}

export function AccessDeniedState(props: Omit<StateProps, 'icon' | 'tone'>) {
  return (
    <StateBlock {...props} tone="danger" icon={<ShieldAlert className="size-6" aria-hidden />} />
  );
}

export function OfflineBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center gap-2 bg-warning-subtle px-4 py-2 text-sm text-warning-text">
      <WifiOff className="size-4" aria-hidden />
      {message}
    </div>
  );
}
