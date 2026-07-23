'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { COUNTRIES } from '@/config/reference_data';

export default function CompanyContactStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);

  const [values, set_values] = useState({
    business_email: '',
    business_phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'AE',
  });

  useEffect(() => {
    const c = draft?.company;
    if (c) {
      set_values((v) => ({
        ...v,
        business_email: c.business_email ?? '',
        business_phone: c.business_phone ?? '',
        line1: c.address?.line1 ?? '',
        line2: c.address?.line2 ?? '',
        city: c.address?.city ?? '',
        state: c.address?.state ?? '',
        postal_code: c.address?.postal_code ?? '',
        country: c.address?.country ?? c.country ?? 'AE',
      }));
    }
  }, [draft]);

  function set_field(field: keyof typeof values, value: string) {
    set_values((v) => ({ ...v, [field]: value }));
  }

  function on_next() {
    patch(
      {
        company: {
          business_email: values.business_email || undefined,
          business_phone: values.business_phone || undefined,
          address: {
            line1: values.line1 || null,
            line2: values.line2 || null,
            city: values.city || null,
            state: values.state || null,
            postal_code: values.postal_code || null,
            country: values.country || null,
          },
        },
        step_states: { company_setup: 'complete', localization: 'in_progress' },
        current_step: 'localization',
      },
      { immediate: true },
    );
    router.push('/onboarding/localization');
  }

  return (
    <OnboardingStepShell
      title={t('ob.step.company_contact')}
      description="How can people and partners reach this company?"
      back_href="/onboarding/company_legal"
      on_next={on_next}
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Business email" hint={t('common.optional')}>
            <TextInput type="email" is_ltr_field value={values.business_email} onChange={(e) => set_field('business_email', e.target.value)} />
          </FormField>
          <FormField label="Business phone" hint={t('common.optional')}>
            <TextInput type="tel" is_ltr_field value={values.business_phone} onChange={(e) => set_field('business_phone', e.target.value)} />
          </FormField>
        </div>

        <FormField label="Address line 1">
          <TextInput value={values.line1} onChange={(e) => set_field('line1', e.target.value)} />
        </FormField>
        <FormField label="Address line 2" hint={t('common.optional')}>
          <TextInput value={values.line2} onChange={(e) => set_field('line2', e.target.value)} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="City">
            <TextInput value={values.city} onChange={(e) => set_field('city', e.target.value)} />
          </FormField>
          <FormField label="State / province" hint={t('common.optional')}>
            <TextInput value={values.state} onChange={(e) => set_field('state', e.target.value)} />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Postal code" hint={t('common.optional')}>
            <TextInput is_ltr_field value={values.postal_code} onChange={(e) => set_field('postal_code', e.target.value)} />
          </FormField>
          <FormField label="Country">
            <Select options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} value={values.country} onChange={(e) => set_field('country', e.target.value)} />
          </FormField>
        </div>
      </div>
    </OnboardingStepShell>
  );
}
