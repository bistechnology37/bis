'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { BillingCycle, Package } from '@/types';
import { package_service } from '@/services';
import { PackageCard } from '@/features/packages/package_card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/feedback/skeleton';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { CURRENCIES } from '@/config/reference_data';
import { toast } from '@/state/toast_store';
import { cn } from '@/lib/cn';

const CURRENCY_CHOICES = ['USD', 'AED', 'SAR', 'EUR', 'GBP'];

export default function PackagesPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [packages, set_packages] = useState<Package[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [billing_cycle, set_billing_cycle] = useState<BillingCycle>('annual');
  const [currency, set_currency] = useState('USD');

  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const load = use_onboarding_store((s) => s.load);

  useEffect(() => {
    void load();
    package_service.list().then((list) => {
      set_packages(list);
      set_loading(false);
    });
  }, [load]);

  // Restore any previously selected billing cycle / currency from the draft.
  useEffect(() => {
    if (draft) {
      set_billing_cycle(draft.billing_cycle);
      set_currency(draft.currency || 'USD');
    }
  }, [draft]);

  function handle_select(pkg: Package) {
    if (pkg.is_contact_sales) {
      toast.info('Our team will reach out', 'The Enterprise plan is tailored to your needs.');
      return;
    }
    patch(
      { package_id: pkg.id, billing_cycle, currency, step_states: { package: 'complete' } },
      { immediate: true },
    );
    toast.success(`${pkg.name} plan selected`);
    router.push('/signup');
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          {t('packages.title')}
        </h1>
        <p className="mt-3 text-md text-fg-secondary">{t('packages.subtitle')}</p>
      </div>

      {/* Controls: billing cycle + display currency */}
      <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <div
          role="tablist"
          aria-label="Billing cycle"
          className="inline-flex rounded-full border border-stroke bg-surface p-1"
        >
          {(['monthly', 'annual'] as BillingCycle[]).map((cycle) => (
            <button
              key={cycle}
              role="tab"
              aria-selected={billing_cycle === cycle}
              onClick={() => set_billing_cycle(cycle)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                billing_cycle === cycle ? 'bg-brand text-on-brand' : 'text-fg-secondary hover:text-fg',
              )}
            >
              {t(cycle === 'monthly' ? 'packages.monthly' : 'packages.annual')}
              {cycle === 'annual' ? (
                <span className="ms-1.5 text-xs text-accent-text">· {t('packages.annual_savings')}</span>
              ) : null}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-fg-secondary">
          <span className="sr-only">Display currency</span>
          <select
            value={currency}
            onChange={(e) => set_currency(e.target.value)}
            aria-label="Display currency"
            className="h-9 rounded-md border border-input-border bg-input px-2.5 text-sm text-input-text focus-visible:outline-none"
          >
            {CURRENCY_CHOICES.map((c) => (
              <option key={c} value={c}>
                {c} — {CURRENCIES.find((x) => x.code === c)?.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Cards */}
      {is_loading ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[420px]" />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              billing_cycle={billing_cycle}
              display_currency={currency}
              is_selected={draft?.package_id === pkg.id}
              onSelect={handle_select}
            />
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Button variant="link" as_child>
          <Link href="/packages/compare">{t('packages.compare')}</Link>
        </Button>
      </div>
    </div>
  );
}
