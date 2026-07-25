'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye } from 'lucide-react';
import type { ReactNode } from 'react';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { Select } from '@/components/forms/select';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { LocalePreviewCard } from '@/features/onboarding/locale_preview';
import { RtlPreview } from '@/features/onboarding/rtl_preview';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import type { RegionalSettings } from '@/types';
import { CURRENCIES, TIMEZONES, LANGUAGES, DATE_FORMATS } from '@/config/reference_data';

const DEFAULT_REGIONAL: RegionalSettings = {
  currency: 'AED', timezone: 'Asia/Dubai', default_language: 'en', ui_direction: 'ltr',
  date_format: 'dd/MM/yyyy', time_format: '12h', first_day_of_week: 'sunday',
  decimal_precision: 2, decimal_separator: '.', thousands_separator: ',',
  fiscal_year_start_month: 1, fiscal_periods: 12,
};

export default function LocalizationStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const [regional, set_regional] = useState<RegionalSettings>(DEFAULT_REGIONAL);
  const [preview_open, set_preview_open] = useState(false);

  useEffect(() => {
    if (draft?.regional) set_regional((r) => ({ ...r, ...draft.regional }));
  }, [draft]);

  function set_field<K extends keyof RegionalSettings>(key: K, value: RegionalSettings[K]) {
    set_regional((r) => {
      const next = { ...r, [key]: value };
      // Selecting an RTL language flips the direction suggestion.
      if (key === 'default_language') {
        const lang = LANGUAGES.find((l) => l.code === value);
        if (lang) next.ui_direction = lang.direction;
      }
      return next;
    });
  }

  function on_next() {
    patch(
      {
        regional,
        currency: regional.currency,
        step_states: { localization: 'complete', review: 'in_progress' },
        current_step: 'review',
      },
      { immediate: true },
    );
    router.push('/onboarding/review');
  }

  const num = (v: string) => Number(v);

  return (
    <OnboardingStepShell
      title={t('ob.loc.title')}
      description="Applies to your organization and first company. Each company can override this later."
      back_href="/onboarding/company_contact"
      on_next={on_next}
      aside={
        <div className="flex flex-col gap-4">
          <LocalePreviewCard regional={regional} />
          <Button variant="secondary" is_full_width start_icon={<Eye className="size-4" />} onClick={() => set_preview_open(true)}>
            {t('ob.loc.preview_rtl')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-8">
        <Section title="Language &amp; direction">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Default language">
              <Select options={LANGUAGES.map((l) => ({ value: l.code, label: `${l.name} — ${l.native_name}` }))} value={regional.default_language} onChange={(e) => set_field('default_language', e.target.value)} />
            </FormField>
            <FormField label={t('ob.loc.direction')}>
              <Select options={[{ value: 'ltr', label: 'Left-to-right (LTR)' }, { value: 'rtl', label: 'Right-to-left (RTL)' }]} value={regional.ui_direction} onChange={(e) => set_field('ui_direction', e.target.value as 'ltr' | 'rtl')} />
            </FormField>
          </div>
        </Section>

        <Section title="Date &amp; time">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Timezone">
              <Select options={TIMEZONES.map((tz) => ({ value: tz, label: tz }))} value={regional.timezone} onChange={(e) => set_field('timezone', e.target.value)} />
            </FormField>
            <FormField label="Date format">
              <Select options={DATE_FORMATS.map((f) => ({ value: f, label: f }))} value={regional.date_format} onChange={(e) => set_field('date_format', e.target.value)} />
            </FormField>
            <FormField label="Time format">
              <Select options={[{ value: '12h', label: '12-hour' }, { value: '24h', label: '24-hour' }]} value={regional.time_format} onChange={(e) => set_field('time_format', e.target.value as '12h' | '24h')} />
            </FormField>
            <FormField label="First day of week">
              <Select options={[{ value: 'saturday', label: 'Saturday' }, { value: 'sunday', label: 'Sunday' }, { value: 'monday', label: 'Monday' }]} value={regional.first_day_of_week} onChange={(e) => set_field('first_day_of_week', e.target.value as RegionalSettings['first_day_of_week'])} />
            </FormField>
          </div>
        </Section>

        <Section title="Numbers &amp; currency">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Currency">
              <Select options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` }))} value={regional.currency} onChange={(e) => set_field('currency', e.target.value)} />
            </FormField>
            <FormField label="Decimal precision">
              <Select options={[0, 1, 2, 3].map((n) => ({ value: String(n), label: String(n) }))} value={String(regional.decimal_precision)} onChange={(e) => set_field('decimal_precision', num(e.target.value))} />
            </FormField>
            <FormField label="Decimal separator">
              <Select options={[{ value: '.', label: 'Dot (.)' }, { value: ',', label: 'Comma (,)' }]} value={regional.decimal_separator} onChange={(e) => set_field('decimal_separator', e.target.value as '.' | ',')} />
            </FormField>
            <FormField label="Thousands separator">
              <Select options={[{ value: ',', label: 'Comma (,)' }, { value: '.', label: 'Dot (.)' }, { value: ' ', label: 'Space' }, { value: 'none', label: 'None' }]} value={regional.thousands_separator} onChange={(e) => set_field('thousands_separator', e.target.value as RegionalSettings['thousands_separator'])} />
            </FormField>
          </div>
        </Section>

        <Section title="Fiscal calendar">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Fiscal year start month">
              <Select options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2026, i, 1).toLocaleString('en', { month: 'long' }) }))} value={String(regional.fiscal_year_start_month)} onChange={(e) => set_field('fiscal_year_start_month', num(e.target.value))} />
            </FormField>
            <FormField label="Fiscal periods">
              <Select options={[4, 12, 13].map((n) => ({ value: String(n), label: String(n) }))} value={String(regional.fiscal_periods)} onChange={(e) => set_field('fiscal_periods', num(e.target.value))} />
            </FormField>
          </div>
        </Section>
      </div>

      <Drawer open={preview_open} onOpenChange={set_preview_open} title={t('ob.loc.preview_rtl')} description="See how the shell mirrors for the selected direction.">
        <RtlPreview direction={regional.ui_direction} language={regional.default_language} />
      </Drawer>
    </OnboardingStepShell>
  );
}

// Card-free section grouping (label + divider), consistent with the auth forms.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="text-2xs font-semibold uppercase tracking-wider text-fg-tertiary">{title}</span>
        <span className="h-px flex-1 bg-stroke-subtle" />
      </div>
      {children}
    </section>
  );
}
