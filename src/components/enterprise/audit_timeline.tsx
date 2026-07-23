'use client';

import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import type { AuditEvent } from '@/types';
import { audit_service } from '@/services';
import { format_datetime, format_relative } from '@/localization/formatters';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState } from '@/components/feedback/states';

// Simple vertical activity timeline for a single resource's audit trail.
export function AuditTimeline({ resource_id }: { resource_id: string }) {
  const [events, set_events] = useState<AuditEvent[]>([]);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    audit_service.for_resource(resource_id).then((rows) => {
      if (!is_active) return;
      set_events(rows);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, [resource_id]);

  if (is_loading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="size-2.5 rounded-full" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={<History className="size-6" aria-hidden />}
        title="No recorded activity"
        description="Changes to this record will appear here."
      />
    );
  }

  return (
    <ol className="flex flex-col">
      {events.map((event, i) => {
        const is_last = i === events.length - 1;
        return (
          <li key={event.id} className="flex gap-3">
            {/* Rail: dot + connecting line drawn with hierarchy-rail token. */}
            <div className="flex flex-col items-center">
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-hierarchy-rail-active" aria-hidden />
              {!is_last ? <span className="w-px flex-1 bg-hierarchy-rail" aria-hidden /> : null}
            </div>
            <div className={cn_pb(is_last)}>
              <p className="text-sm text-fg">{event.summary}</p>
              <p className="mt-0.5 text-xs text-fg-tertiary">
                <span className="font-medium text-fg-secondary">{event.actor_name}</span>
                {' · '}
                <time dateTime={event.occurred_at} title={format_datetime(event.occurred_at)}>
                  {format_relative(event.occurred_at)}
                </time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// Bottom padding only when the item is not the last (keeps the rail tidy).
function cn_pb(is_last: boolean): string {
  return is_last ? 'pb-0' : 'pb-5';
}
