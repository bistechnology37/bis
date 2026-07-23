'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { InheritanceField } from '@/components/onboarding/inheritance_field';
import { Alert } from '@/components/feedback/alert';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { COUNTRIES, COMPANY_TYPES } from '@/config/reference_data';

export default function CompanyLegalStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);

  const org = draft?.organization;
  const company = draft?.company;

  const [values, set_values] = useState({
    legal_name: '',
    display_name: '',
    company_type: 'Limited Liability Company',
    country: 'AE',
    registration_number: '',
    tax_number: '',
    website: '',
  });
  const [error, set_error] = useState<string | null>(null);

  useEffect(() => {
    if (company) {
      set_values((v) => ({
        ...v,
        legal_name: company.legal_name ?? '',
        display_name: company.display_name ?? '',
        company_type: company.company_type ?? 'Limited Liability Company',
        country: company.country ?? 'AE',
        registration_number: company.registration_number ?? '',
        tax_number: company.tax_number ?? '',
        website: company.website ?? '',
      }));
    }
  }, [company]);

  const inherited = new Set(company?.inherited_fields ?? []);

  function set_field(field: keyof typeof values, value: string, was_inherited_key?: string) {
    set_values((v) => ({ ...v, [field]: value }));
    // Editing an inherited field customises it.
    if (was_inherited_key && inherited.has(was_inherited_key)) {
      const next = (company?.inherited_fields ?? []).filter((f) => f !== was_inherited_key);
      patch({ company: { inherited_fields: next } });
    }
  }

  function restore(field: keyof typeof values, org_value: string | undefined | null, key: string) {
    set_values((v) => ({ ...v, [field]: org_value ?? '' }));
    const next = Array.from(new Set([...(company?.inherited_fields ?? []), key]));
    patch({ company: { inherited_fields: next } });
  }

  function on_next() {
    if (values.legal_name.trim().length < 2) {
      set_error('Enter the company legal name.');
      return;
    }
    patch(
      {
        company: {
          ...values,
          display_name: values.display_name || values.legal_name,
        },
        step_states: { company_setup: 'in_progress' },
      },
      { immediate: true },
    );
    router.push('/onboarding/company_contact');
  }

  return (
    <OnboardingStepShell
      title={t('ob.step.company_legal')}
      description="Your company is a separate legal entity. Values inherited from the organization are labelled."
      back_href="/onboarding/company_setup"
      on_next={on_next}
    >
      <div className="flex flex-col gap-4">
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <InheritanceField
          label={t('ob.company.legal_name')}
          is_required
          is_inherited={inherited.has('legal_name')}
          can_restore={!inherited.has('legal_name')}
          onRestore={() => restore('legal_name', org?.name, 'legal_name')}
        >
          <TextInput value={values.legal_name} onChange={(e) => set_field('legal_name', e.target.value, 'legal_name')} />
        </InheritanceField>

        <FormField label={t('ob.company.display_name')}>
          <TextInput value={values.display_name} onChange={(e) => set_field('display_name', e.target.value)} placeholder="Shown across the app" />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <InheritanceField
            label="Company type"
            is_inherited={inherited.has('company_type')}
            can_restore={!inherited.has('company_type')}
            onRestore={() => restore('company_type', 'Limited Liability Company', 'company_type')}
          >
            <Select options={COMPANY_TYPES.map((c) => ({ value: c, label: c }))} value={values.company_type} onChange={(e) => set_field('company_type', e.target.value, 'company_type')} />
          </InheritanceField>
          <InheritanceField
            label={t('ob.account.country')}
            is_inherited={inherited.has('country')}
            can_restore={!inherited.has('country')}
            onRestore={() => restore('country', org?.country, 'country')}
          >
            <Select options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} value={values.country} onChange={(e) => set_field('country', e.target.value, 'country')} />
          </InheritanceField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Registration number" hint={t('common.optional')}>
            <TextInput is_ltr_field value={values.registration_number} onChange={(e) => set_field('registration_number', e.target.value)} />
          </FormField>
          <FormField label="Tax number" hint={t('common.optional')}>
            <TextInput is_ltr_field value={values.tax_number} onChange={(e) => set_field('tax_number', e.target.value, 'tax_number')} />
          </FormField>
        </div>

        <FormField label="Website" hint={t('common.optional')}>
          <TextInput is_ltr_field value={values.website} onChange={(e) => set_field('website', e.target.value, 'website')} placeholder="https://" />
        </FormField>

        <p className="text-xs text-fg-tertiary">
          A business-readable company code (e.g. CMP-0005) is generated automatically on creation,
          alongside a separate internal identifier.
        </p>
      </div>
    </OnboardingStepShell>
  );
}
