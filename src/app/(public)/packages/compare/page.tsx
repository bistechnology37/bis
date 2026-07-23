'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Minus } from 'lucide-react';
import type { Package } from '@/types';
import { package_service } from '@/services';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/feedback/skeleton';
import { useTranslation } from '@/localization/i18n';
import { format_currency } from '@/localization/formatters';
import { use_onboarding_store } from '@/state/onboarding_store';
import { toast } from '@/state/toast_store';
import { cn } from '@/lib/cn';

interface Row {
  label: string;
  value: (p: Package) => React.ReactNode;
}

const MODULE_KEYS = [
  { key: 'enterprise', name: 'Enterprise management' },
  { key: 'access', name: 'People & access' },
  { key: 'subscription', name: 'Subscription & licenses' },
  { key: 'audit', name: 'Audit & compliance' },
  { key: 'reports', name: 'Reports & analytics' },
  { key: 'operations', name: 'Operations' },
  { key: 'workflow', name: 'Workflow automation' },
];

function bool_cell(on: boolean) {
  return on ? (
    <Check className="mx-auto size-4 text-success-icon" aria-label="Included" />
  ) : (
    <Minus className="mx-auto size-4 text-fg-tertiary" aria-label="Not included" />
  );
}

export default function ComparePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [packages, set_packages] = useState<Package[]>([]);
  const [is_loading, set_loading] = useState(true);
  const patch = use_onboarding_store((s) => s.patch);

  useEffect(() => {
    package_service.list().then((list) => {
      set_packages(list);
      set_loading(false);
    });
  }, []);

  function select(pkg: Package) {
    if (pkg.is_contact_sales) {
      toast.info('Our team will reach out');
      return;
    }
    patch({ package_id: pkg.id, step_states: { package: 'complete' } }, { immediate: true });
    router.push('/signup');
  }

  const rows: Row[] = [
    { label: t('packages.monthly'), value: (p) => (p.is_contact_sales ? '—' : format_currency(p.monthly_price, { currency: p.currency, decimal_precision: 0 })) },
    { label: t('packages.annual'), value: (p) => (p.is_contact_sales ? '—' : format_currency(p.annual_price, { currency: p.currency, decimal_precision: 0 })) },
    { label: t('packages.user_licenses'), value: (p) => p.included_user_licenses },
    { label: t('packages.companies'), value: (p) => p.company_limit },
    { label: t('packages.branches'), value: (p) => p.branch_limit },
    { label: t('packages.storage'), value: (p) => `${p.storage_quota_gb} GB` },
    { label: t('packages.support'), value: (p) => <span className="capitalize">{p.support_level}</span> },
    { label: 'Custom roles', value: (p) => bool_cell(p.has_custom_roles) },
    { label: 'Audit features', value: (p) => bool_cell(p.has_audit_features) },
    ...MODULE_KEYS.map((m) => ({
      label: m.name,
      value: (p: Package) => bool_cell(p.modules.find((x) => x.key === m.key)?.is_included ?? false),
    })),
  ];

  if (is_loading) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-fg sm:text-3xl">{t('packages.compare')}</h1>
      <p className="mt-2 text-sm text-fg-secondary">
        {t('packages.subtitle')} <Badge tone="warning" className="ms-1">{t('common.demo_data')}</Badge>
      </p>

      <div className="scrollbar-thin mt-8 overflow-x-auto rounded-xl border border-table-border">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead className="sticky top-14 z-[1] bg-table-header">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-semibold text-table-header-text">
                Feature
              </th>
              {packages.map((p) => (
                <th key={p.id} scope="col" className="px-4 py-3 text-center font-semibold text-table-header-text">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-fg">{p.name}</span>
                    {p.is_recommended ? <Badge tone="brand">{t('packages.recommended')}</Badge> : null}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-table-border">
            {rows.map((row) => (
              <tr key={row.label} className="odd:bg-table-row even:bg-table-row-alt">
                <th scope="row" className="px-4 py-2.5 text-start font-medium text-fg-secondary">
                  {row.label}
                </th>
                {packages.map((p) => (
                  <td key={p.id} className={cn('px-4 py-2.5 text-center text-fg tabular-nums')}>
                    {row.value(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="px-4 py-4" />
              {packages.map((p) => (
                <td key={p.id} className="px-4 py-4 text-center">
                  <Button size="sm" variant={p.is_recommended ? 'primary' : 'secondary'} onClick={() => select(p)}>
                    {p.is_contact_sales ? t('packages.contact_sales') : t('packages.select')}
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
