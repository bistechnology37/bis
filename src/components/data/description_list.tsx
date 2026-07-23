import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface DescriptionItem {
  term: ReactNode;
  value: ReactNode;
  // Optional inheritance badge etc. rendered beside the value.
  badge?: ReactNode;
  full_width?: boolean;
}

// Two-column term/value grid for detail views; stacks on mobile.
export function DescriptionList({
  items,
  columns = 2,
  className,
}: {
  items: DescriptionItem[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        'grid gap-x-6 gap-y-4',
        columns === 1 && 'grid-cols-1',
        columns === 2 && 'grid-cols-1 sm:grid-cols-2',
        columns === 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        className,
      )}
    >
      {items.map((item, i) => (
        <div key={i} className={cn('flex flex-col gap-1', item.full_width && 'sm:col-span-full')}>
          <dt className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">
            {item.term}
          </dt>
          <dd className="flex items-center gap-2 text-sm text-fg">
            <span className="min-w-0 break-words">{item.value}</span>
            {item.badge}
          </dd>
        </div>
      ))}
    </dl>
  );
}
