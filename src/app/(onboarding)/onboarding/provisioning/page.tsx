'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, Circle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/feedback/progress_bar';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { provisioning_service, build_initial_job } from '@/services';
import type { ProvisioningJob } from '@/types';
import { cn } from '@/lib/cn';

export default function ProvisioningStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const [job, set_job] = useState<ProvisioningJob | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!draft || started.current) return;
    started.current = true;
    const initial = build_initial_job(draft.reference);
    set_job(initial);
    void run(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  async function run(from: ProvisioningJob) {
    const final = await provisioning_service.run(from, (j) => set_job({ ...j }));
    if (final.job_status === 'complete') {
      patch({ step_states: { provisioning: 'complete', welcome: 'in_progress' }, current_step: 'welcome' }, { immediate: true });
      setTimeout(() => router.replace('/onboarding/welcome'), 600);
    } else if (final.job_status === 'failed') {
      router.replace(`/onboarding/provisioning_error?stage=${final.failed_stage}`);
    }
  }

  if (!job) return null;

  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="text-2xl font-semibold text-fg">{t('ob.provisioning.title')}</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">{t('ob.provisioning.safe_leave')}</p>

      <div className="mt-6 rounded-lg border border-stroke bg-surface p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-fg-secondary">{t('ob.provisioning.reference')}</span>
          <span dir="ltr" className="font-mono font-medium text-fg">{job.registration_reference}</span>
        </div>
        <ProgressBar className="mt-3" value={job.percent_complete} show_value tone="accent" />
      </div>

      <ol className="mt-6 flex flex-col gap-1">
        {job.stages.map((stage) => (
          <li
            key={stage.key}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm',
              stage.status === 'running' && 'bg-surface-subtle',
            )}
          >
            <span className="flex size-5 shrink-0 items-center justify-center">
              {stage.status === 'complete' ? (
                <Check className="size-4 text-success-icon" aria-label="Done" />
              ) : stage.status === 'running' ? (
                <Loader2 className="size-4 animate-spin text-brand" aria-label="In progress" />
              ) : stage.status === 'failed' ? (
                <X className="size-4 text-danger-icon" aria-label="Failed" />
              ) : (
                <Circle className="size-3 text-fg-disabled" aria-hidden />
              )}
            </span>
            <span className={cn(stage.status === 'pending' ? 'text-fg-tertiary' : 'text-fg')}>
              {stage.label}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-center text-xs text-fg-tertiary">
        You can safely leave this page. Use the Demo panel to force a failure at a specific stage.
      </p>

      {/* Escape hatch for the presenter if the tab was left idle. */}
      <div className="mt-4 text-center">
        <Button variant="link" onClick={() => router.replace('/onboarding/welcome')}>
          Skip to welcome
        </Button>
      </div>
    </div>
  );
}
