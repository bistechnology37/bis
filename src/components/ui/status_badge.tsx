import type { RecordStatus } from '@/types';
import { Badge, type BadgeTone } from './badge';

const STATUS_MAP: Record<RecordStatus, { tone: BadgeTone; label: string }> = {
  draft: { tone: 'warning', label: 'Draft' },
  active: { tone: 'success', label: 'Active' },
  archived: { tone: 'neutral', label: 'Archived' },
  suspended: { tone: 'danger', label: 'Suspended' },
  locked: { tone: 'info', label: 'Locked' },
};

// Record-status badge. Always pairs colour with a text label + dot so status
// is never communicated by colour alone (accessibility).
export function StatusBadge({ status, label }: { status: RecordStatus; label?: string }) {
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.active;
  return (
    <Badge tone={cfg.tone} with_dot>
      {label ?? cfg.label}
    </Badge>
  );
}
