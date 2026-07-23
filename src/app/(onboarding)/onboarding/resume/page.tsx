'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { STEPPER_STEPS } from '@/components/onboarding/onboarding_stepper';
import type { OnboardingStep } from '@/types';

// Where to resume for each visible step.
const STEP_ROUTE: Record<OnboardingStep, string> = {
  package: '/packages',
  account: '/signup',
  verify_email: '/verify_email/pending',
  organization: '/onboarding/organization',
  company_setup: '/onboarding/company_setup',
  company_legal: '/onboarding/company_legal',
  company_contact: '/onboarding/company_contact',
  localization: '/onboarding/localization',
  review: '/onboarding/review',
  billing: '/onboarding/billing',
  payment: '/onboarding/payment',
  provisioning: '/onboarding/provisioning',
  welcome: '/onboarding/welcome',
};

export default function ResumePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const load = use_onboarding_store((s) => s.load);
  const reset = use_onboarding_store((s) => s.reset);

  useEffect(() => {
    void load();
  }, [load]);

  if (!draft) return null;
  const next_route = STEP_ROUTE[draft.current_step] ?? '/onboarding/organization';

  return (
    <div className="mx-auto max-w-lg py-4">
      <h1 className="text-2xl font-semibold text-fg">{t('save.resume_title')}</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">
        Your progress is saved. Continue where you left off, or review completed steps.
      </p>

      <Card className="mt-6">
        <CardContent className="flex flex-col gap-2">
          {STEPPER_STEPS.map((s) => {
            const state = draft.step_states[s.step];
            const is_done = state === 'complete';
            const is_current = s.step === draft.current_step;
            return (
              <div key={s.step} className="flex items-center justify-between gap-3 rounded-md px-1 py-1.5">
                <span className="flex items-center gap-2.5 text-sm">
                  <span className={`flex size-5 items-center justify-center rounded-full border text-xs ${is_done ? 'border-success bg-success text-on-brand' : 'border-stroke text-fg-tertiary'}`}>
                    {is_done ? <Check className="size-3" aria-hidden /> : ''}
                  </span>
                  <span className={is_current ? 'font-semibold text-fg' : 'text-fg-secondary'}>{t(s.label_key)}</span>
                </span>
                {is_current ? <Badge tone="brand">Current</Badge> : is_done ? <Badge tone="success">Done</Badge> : null}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3">
        <Button is_full_width end_icon={<ArrowRight className="size-4 rtl-flip" />} onClick={() => router.push(next_route)}>
          {t('common.continue')}
        </Button>
        <Button
          variant="ghost"
          is_full_width
          start_icon={<RotateCcw className="size-4" />}
          onClick={() => {
            reset();
            router.push('/packages');
          }}
        >
          Start over
        </Button>
      </div>
    </div>
  );
}
