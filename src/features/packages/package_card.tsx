'use client';

import { Check, Sparkles } from 'lucide-react';
import type { BillingCycle, Package } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';
import { format_currency } from '@/localization/formatters';
import { cn } from '@/lib/cn';

export function PackageCard({
  pkg,
  billing_cycle,
  display_currency,
  is_selected,
  onSelect,
}: {
  pkg: Package;
  billing_cycle: BillingCycle;
  display_currency: string;
  is_selected: boolean;
  onSelect: (pkg: Package) => void;
}) {
  const { t } = useTranslation();
  const amount = billing_cycle === 'annual' ? pkg.annual_price : pkg.monthly_price;
  const included_modules = pkg.modules.filter((m) => m.is_included);

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-xl border bg-surface p-6 transition-shadow',
        pkg.is_recommended ? 'border-brand-border shadow-e2' : 'border-stroke',
        is_selected && 'ring-2 ring-[color:var(--accent-default)]',
      )}
    >
      {pkg.is_recommended ? (
        <span className="absolute -top-3 start-6 inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-xs font-medium text-on-brand">
          <Sparkles className="size-3.5" aria-hidden />
          {t('packages.recommended')}
        </span>
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-fg">{pkg.name}</h3>
          <p className="mt-1 text-sm text-fg-secondary">{pkg.description}</p>
        </div>
      </div>

      <div className="mt-5">
        {pkg.is_contact_sales ? (
          <p className="text-2xl font-semibold text-fg">{t('packages.contact_sales')}</p>
        ) : (
          <p className="flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold text-fg tabular-nums">
              {format_currency(amount, { currency: display_currency, decimal_precision: 0 })}
            </span>
            <span className="text-sm text-fg-tertiary">
              {billing_cycle === 'annual' ? t('packages.per_year') : t('packages.per_month')}
            </span>
          </p>
        )}
      </div>

      <div className="mt-5">
        {pkg.is_contact_sales ? (
          <Button variant="outline" is_full_width onClick={() => onSelect(pkg)}>
            {t('packages.contact_sales')}
          </Button>
        ) : (
          <Button
            variant={is_selected ? 'primary' : pkg.is_recommended ? 'primary' : 'secondary'}
            is_full_width
            onClick={() => onSelect(pkg)}
          >
            {is_selected ? t('packages.selected') : t('packages.select')}
          </Button>
        )}
      </div>

      <ul className="mt-6 flex flex-col gap-2.5 text-sm">
        <Feature>{pkg.included_user_licenses} {t('packages.user_licenses')}</Feature>
        <Feature>
          {pkg.company_limit} {t('packages.companies')} · {pkg.branch_limit} {t('packages.branches')}
        </Feature>
        <Feature>{pkg.storage_quota_gb} GB {t('packages.storage')}</Feature>
        <Feature>
          <span className="capitalize">{pkg.support_level}</span> {t('packages.support')}
        </Feature>
        {included_modules.map((m) => (
          <Feature key={m.key}>{m.name}</Feature>
        ))}
        {pkg.has_custom_roles ? <Feature>Custom roles</Feature> : null}
        {pkg.has_audit_features ? <Feature>Audit &amp; compliance</Feature> : null}
      </ul>

      {pkg.is_demonstration_pricing ? (
        <div className="mt-5 border-t border-stroke-subtle pt-3">
          <Badge tone="warning">{t('common.demo_data')}</Badge>
        </div>
      ) : null}
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-fg-secondary">
      <Check className="mt-0.5 size-4 shrink-0 text-success-icon" aria-hidden />
      <span>{children}</span>
    </li>
  );
}
