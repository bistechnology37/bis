'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { RadioGroup } from '@/components/forms/radio_group';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';

export default function CompanySetupStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const [choice, set_choice] = useState<'inherit' | 'custom'>('inherit');

  useEffect(() => {
    if (draft?.company?.inheritance_choice) set_choice(draft.company.inheritance_choice);
  }, [draft]);

  function on_next() {
    const org = draft?.organization;
    // Keep organization + company as SEPARATE records even when inheriting —
    // we copy values as a starting point and track which fields are inherited.
    const inherited_fields =
      choice === 'inherit' ? ['legal_name', 'country', 'company_type', 'website', 'tax_number'] : [];

    patch(
      {
        company: {
          inheritance_choice: choice,
          legal_name: choice === 'inherit' ? (org?.name ?? '') : '',
          display_name: choice === 'inherit' ? (org?.name ?? '') : '',
          company_type: 'Limited Liability Company',
          country: choice === 'inherit' ? (org?.country ?? 'AE') : 'AE',
          website: choice === 'inherit' ? org?.website : undefined,
          tax_number: choice === 'inherit' ? org?.tax_number : undefined,
          address: { line1: null, line2: null, city: null, state: null, postal_code: null, country: org?.country ?? null },
          inherited_fields,
        },
        step_states: { company_setup: 'in_progress' },
        current_step: 'company_setup',
      },
      { immediate: true },
    );
    router.push('/onboarding/company_legal');
  }

  return (
    <OnboardingStepShell
      title={t('ob.company.title')}
      description={t('ob.company.inherit_choice')}
      back_href="/onboarding/organization"
      on_next={on_next}
      next_label={t('common.next')}
    >
      <RadioGroup
        name="inheritance"
        variant="card"
        value={choice}
        onValueChange={(v) => set_choice(v as 'inherit' | 'custom')}
        options={[
          { value: 'inherit', label: t('ob.company.use_org'), description: t('ob.company.use_org_desc') },
          { value: 'custom', label: t('ob.company.custom'), description: t('ob.company.custom_desc') },
        ]}
      />
    </OnboardingStepShell>
  );
}
