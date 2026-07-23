'use client';

import type { Quota } from '@/types';
import { ProgressBar } from '@/components/feedback/progress_bar';

// Renders a single quota as a labelled progress bar with a used / limit read-out.
// Storage quotas (unit === 'gb') are shown in GB; -1 limit means unlimited.
export function QuotaProgress({ quota }: { quota: Quota }) {
  const is_unlimited = quota.limit < 0;
  const unit_suffix = quota.unit === 'gb' ? ' GB' : '';
  const used_display = `${quota.used}${unit_suffix}`;
  const limit_display = is_unlimited ? 'Unlimited' : `${quota.limit}${unit_suffix}`;
  const percent = is_unlimited || quota.limit === 0 ? 0 : (quota.used / quota.limit) * 100;
  const tone = percent >= 90 ? 'accent' : percent >= 70 ? 'brand' : 'success';

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-fg">{quota.name}</span>
        <span className="text-fg-secondary tabular-nums">
          {used_display} <span className="text-fg-tertiary">/ {limit_display}</span>
        </span>
      </div>
      <ProgressBar value={percent} tone={tone} />
    </div>
  );
}
