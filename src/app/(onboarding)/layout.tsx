'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AppLogo } from '@/components/ui/app_logo';
import { Button } from '@/components/ui/button';
import { OnboardingStepper } from '@/components/onboarding/onboarding_stepper';
import { SaveStatusIndicator } from '@/components/onboarding/save_status_indicator';
import { use_onboarding_store } from '@/state/onboarding_store';
import { useTranslation } from '@/localization/i18n';
import type { OnboardingStep } from '@/types';

// Maps the current route to the wizard step for the stepper highlight.
const ROUTE_STEP: Record<string, OnboardingStep> = {
  '/onboarding/organization': 'organization',
  '/onboarding/company_setup': 'company_setup',
  '/onboarding/company_legal': 'company_setup',
  '/onboarding/company_contact': 'company_setup',
  '/onboarding/localization': 'localization',
  '/onboarding/review': 'review',
  '/onboarding/billing': 'billing',
  '/onboarding/payment': 'payment',
  '/onboarding/payment_processing': 'payment',
  '/onboarding/payment_success': 'payment',
  '/onboarding/payment_pending': 'payment',
  '/onboarding/payment_failed': 'payment',
  '/onboarding/provisioning': 'provisioning',
  '/onboarding/provisioning_error': 'provisioning',
  '/onboarding/welcome': 'welcome',
};

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const load = use_onboarding_store((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  // The welcome + provisioning screens are full-bleed (no stepper rail).
  const is_full_bleed = pathname.includes('welcome');
  const current_step = ROUTE_STEP[pathname] ?? 'organization';

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-[1100] border-b border-stroke bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 sm:px-6">
          <Link href="/packages">
            <AppLogo />
          </Link>
          <div className="ms-auto flex items-center gap-4">
            <SaveStatusIndicator />
            <Button variant="ghost" size="sm" onClick={() => router.push('/onboarding/resume')}>
              {t('common.save_exit')}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1100px] flex-1 gap-10 px-4 py-8 sm:px-6">
        {!is_full_bleed ? (
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24">
              {draft ? (
                <OnboardingStepper current={current_step} step_states={draft.step_states} />
              ) : null}
            </div>
          </aside>
        ) : null}
        <main className="min-w-0 flex-1">
          {!is_full_bleed && draft ? (
            <div className="mb-5 lg:hidden">
              <OnboardingStepper current={current_step} step_states={draft.step_states} />
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
