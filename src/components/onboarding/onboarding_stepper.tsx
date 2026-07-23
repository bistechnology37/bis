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
  const current_index = STEPPER_STEPS.findIndex((s) => s.step === current);

  return (
    <>
      {/* Desktop: vertical rail */}
      <ol className="hidden flex-col gap-1 lg:flex" aria-label="Onboarding progress">
        {STEPPER_STEPS.map((s, i) => {
          const state = step_states[s.step];
          const is_current = s.step === current;
          const is_done = state === 'complete' || i < current_index;
          const needs_attention = state === 'needs_attention';
          return (
            <li key={s.step} className="flex items-center gap-3 rounded-md px-2 py-1.5">
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                  is_current && 'border-brand bg-brand text-on-brand',
                  is_done && !is_current && 'border-success bg-success text-on-brand',
                  needs_attention && 'border-warning bg-warning-subtle text-warning-text',
                  !is_current && !is_done && !needs_attention && 'border-stroke text-fg-tertiary',
                )}
                aria-hidden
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
                  'text-sm',
                  is_current ? 'font-semibold text-fg' : 'text-fg-secondary',
                  needs_attention && 'text-warning-text',
                )}
              >
                {t(s.label_key)}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Mobile: compact step count + bar */}
      <div className="lg:hidden">
        <p className="text-sm font-medium text-fg">
          {t('ob.step_count', { current: Math.max(1, current_index + 1), total: STEPPER_STEPS.length })}
        </p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {STEPPER_STEPS.map((s, i) => (
            <span
              key={s.step}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                i <= current_index ? 'bg-brand' : 'bg-surface-sunken',
              )}
            />
          ))}
        </div>
      </div>
    </>
  );
}
