'use client';

import { Check, AlertCircle } from 'lucide-react';
import type { OnboardingStep, StepState } from '@/types';
import { useTranslation } from '@/localization/i18n';
import type { TranslationKey } from '@/localization/dictionaries';
import { cn } from '@/lib/cn';

// The visible wizard steps (payment sub-states + verify collapse into these).
export const STEPPER_STEPS: { step: OnboardingStep; label_key: TranslationKey }[] = [
  { step: 'package', label_key: 'ob.step.package' },
  { step: 'account', label_key: 'ob.step.account' },
  { step: 'organization', label_key: 'ob.step.organization' },
  { step: 'company_setup', label_key: 'ob.step.company_setup' },
  { step: 'localization', label_key: 'ob.step.localization' },
  { step: 'review', label_key: 'ob.step.review' },
  { step: 'billing', label_key: 'ob.step.billing' },
  { step: 'payment', label_key: 'ob.step.payment' },
  { step: 'provisioning', label_key: 'ob.step.provisioning' },
];

export function OnboardingStepper({
  current,
  step_states,
}: {
  current: OnboardingStep;
  step_states: Record<OnboardingStep, StepState>;
}) {
  const { t } = useTranslation();
  const total = STEPPER_STEPS.length;
  const current_index = Math.max(0, STEPPER_STEPS.findIndex((s) => s.step === current));
  const done_count = STEPPER_STEPS.filter(
    (s, i) => step_states[s.step] === 'complete' || i < current_index,
  ).length;
  const percent = Math.round((done_count / total) * 100);

  return (
    <>
      {/* Desktop: connected vertical rail with an overall completion figure. */}
      <div className="hidden lg:block">
        <p className="font-heading text-2xs uppercase tracking-wider text-fg-tertiary">
          {t('dash.setup_completion')}
        </p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold tabular-nums text-fg">{percent}%</span>
          <span className="text-xs text-fg-tertiary">
            {done_count}/{total}
          </span>
        </div>

        <ol className="relative mt-5 flex flex-col" aria-label="Onboarding progress">
          {STEPPER_STEPS.map((s, i) => {
            const state = step_states[s.step];
            const is_current = s.step === current;
            const is_done = state === 'complete' || i < current_index;
            const needs_attention = state === 'needs_attention';
            const is_last = i === total - 1;
            return (
              <li key={s.step} className="relative flex items-center gap-3 pb-4 last:pb-0">
                {/* Connector line to the next marker; green once passed. */}
                {!is_last ? (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute start-3 top-6 -ms-px h-[calc(100%-1.5rem)] w-0.5 rounded-full',
                      is_done ? 'bg-brand' : 'bg-stroke',
                    )}
                  />
                ) : null}
                <span
                  className={cn(
                    'relative z-[1] flex size-6 shrink-0 items-center justify-center rounded-full border text-2xs font-semibold transition-colors',
                    is_current && 'border-brand bg-brand text-on-brand ring-4 ring-brand-subtle',
                    is_done && !is_current && 'border-brand bg-brand text-on-brand',
                    needs_attention && 'border-warning bg-warning-subtle text-warning-text',
                    !is_current && !is_done && !needs_attention && 'border-stroke bg-surface text-fg-tertiary',
                  )}
                  aria-current={is_current ? 'step' : undefined}
                >
                  {needs_attention ? (
                    <AlertCircle className="size-3.5" />
                  ) : is_done && !is_current ? (
                    <Check className="size-3.5" />
                  ) : (
                    i + 1
                  )}
                </span>
                <span
                  className={cn(
                    'font-heading text-sm tracking-normal',
                    is_current ? 'text-fg' : 'text-fg-secondary',
                    needs_attention && 'text-warning-text',
                  )}
                >
                  {t(s.label_key)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile: compact step name + count + progress bar. */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between">
          <p className="font-heading text-sm text-fg">{t(STEPPER_STEPS[current_index].label_key)}</p>
          <p className="text-xs text-fg-tertiary">
            {t('ob.step_count', { current: current_index + 1, total })}
          </p>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {STEPPER_STEPS.map((s, i) => (
            <span
              key={s.step}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                i <= current_index ? 'bg-brand' : 'bg-surface-sunken',
              )}
            />
          ))}
        </div>
      </div>
    </>
  );
}
