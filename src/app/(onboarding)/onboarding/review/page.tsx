'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Pencil, AlertTriangle } from 'lucide-react';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DescriptionList } from '@/components/data/description_list';
import { Alert } from '@/components/feedback/alert';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { package_service } from '@/services';
import { format_currency } from '@/localization/formatters';
import type { Package } from '@/types';

function ReviewSection({ title, href, children, needs_attention }: { title: string; href: string; children: React.ReactNode; needs_attention?: boolean }) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          {title}
          {needs_attention ? <Badge tone="warning">{t('ob.review.needs_attention')}</Badge> : null}
        </CardTitle>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-fg-link hover:underline">
          <Pencil className="size-3.5" aria-hidden /> {t('common.edit')}
        </Link>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default function ReviewStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const [pkg, set_pkg] = useState<Package | null>(null);

  useEffect(() => {
    if (draft?.package_id) package_service.get(draft.package_id).then(set_pkg);
  }, [draft?.package_id]);

  if (!draft) return null;
  const a = draft.account;
  const o = draft.organization;
  const c = draft.company;
  const r = draft.regional;

  const missing: { label: string; href: string }[] = [];
  if (!draft.package_id) missing.push({ label: 'Select a plan', href: '/packages' });
  if (!a.email) missing.push({ label: 'Administrator account', href: '/signup' });
  if (!o?.name) missing.push({ label: 'Organization details', href: '/onboarding/organization' });
  if (!c?.legal_name) missing.push({ label: 'Company details', href: '/onboarding/company_legal' });

  const price = pkg ? (draft.billing_cycle === 'annual' ? pkg.annual_price : pkg.monthly_price) : 0;

  function on_next() {
    if (missing.length > 0) return;
    patch({ step_states: { review: 'complete', billing: 'in_progress' }, current_step: 'billing' }, { immediate: true });
    router.push('/onboarding/billing');
  }

  return (
    <OnboardingStepShell
      variant="plain"
      title={t('ob.review.title')}
      description={t('ob.review.subtitle')}
      back_href="/onboarding/localization"
      on_next={on_next}
      next_disabled={missing.length > 0}
      next_label={t('common.continue')}
    >
      <div className="flex flex-col gap-4">
        {missing.length > 0 ? (
          <Alert tone="warning" title="Some steps need attention">
            <ul className="mt-1 list-inside list-disc">
              {missing.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="font-medium text-fg-link hover:underline">{m.label}</Link>
                </li>
              ))}
            </ul>
          </Alert>
        ) : null}

        <ReviewSection title="Plan" href="/packages">
          <DescriptionList
            columns={2}
            items={[
              { term: 'Package', value: pkg?.name ?? '—' },
              { term: 'Billing cycle', value: <span className="capitalize">{draft.billing_cycle}</span> },
              { term: 'Price', value: pkg ? format_currency(price, { currency: draft.currency, decimal_precision: 0 }) : '—' },
              { term: 'Included licenses', value: pkg?.included_user_licenses ?? '—' },
            ]}
          />
        </ReviewSection>

        <ReviewSection title="Administrator" href="/signup">
          <DescriptionList
            columns={2}
            items={[
              { term: 'Name', value: [a.first_name, a.middle_name, a.last_name].filter(Boolean).join(' ') || '—' },
              { term: 'Email', value: <span dir="ltr">{a.email ?? '—'}</span> },
              { term: 'Mobile', value: <span dir="ltr">{a.mobile_country_code} {a.mobile_number}</span> },
              { term: 'Becomes', value: 'Organization Owner · Company Manager' },
            ]}
          />
        </ReviewSection>

        <ReviewSection title="Organization" href="/onboarding/organization">
          <DescriptionList
            columns={2}
            items={[
              { term: 'Name', value: o?.name ?? '—' },
              { term: 'Type', value: o?.organization_type ?? '—' },
              { term: 'Industry', value: o?.industry ?? '—' },
              { term: 'Country', value: o?.country ?? '—' },
            ]}
          />
        </ReviewSection>

        <ReviewSection title="First company" href="/onboarding/company_legal">
          <DescriptionList
            columns={2}
            items={[
              { term: 'Legal name', value: c?.legal_name ?? '—' },
              { term: 'Display name', value: c?.display_name ?? '—' },
              { term: 'Type', value: c?.company_type ?? '—' },
              { term: 'Country', value: c?.country ?? '—' },
            ]}
          />
        </ReviewSection>

        <ReviewSection title="Regional settings" href="/onboarding/localization">
          <DescriptionList
            columns={3}
            items={[
              { term: 'Currency', value: r?.currency ?? '—' },
              { term: 'Timezone', value: r?.timezone ?? '—' },
              { term: 'Direction', value: (r?.ui_direction ?? 'ltr').toUpperCase() },
            ]}
          />
        </ReviewSection>

        <div className="flex items-start gap-2 rounded-lg border border-info-border bg-info-subtle p-3 text-sm text-info-text">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t('ob.review.change_impact')} — editing your package, country, currency or legal details may
          change your subscription total and later steps.
        </div>
      </div>
    </OnboardingStepShell>
  );
}
