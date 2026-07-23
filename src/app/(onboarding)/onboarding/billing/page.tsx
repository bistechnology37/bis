'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Checkbox } from '@/components/forms/checkbox';
import { RadioGroup } from '@/components/forms/radio_group';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';

export default function BillingStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);

  const [values, set_values] = useState({
    billing_name: '',
    billing_email: '',
    tax_registration_number: '',
    use_company_address: true,
    payment_method: 'card' as 'card' | 'bank_transfer' | 'provider',
  });

  useEffect(() => {
    const b = draft?.billing;
    const a = draft?.account;
    set_values((v) => ({
      ...v,
      billing_name: b?.billing_name ?? (a ? `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() : ''),
      billing_email: b?.billing_email ?? a?.email ?? '',
      tax_registration_number: b?.tax_registration_number ?? draft?.company?.tax_number ?? '',
      use_company_address: b?.use_company_address ?? true,
      payment_method: b?.payment_method ?? 'card',
    }));
  }, [draft]);

  function on_next() {
    patch(
      {
        billing: {
          billing_name: values.billing_name,
          billing_email: values.billing_email,
          tax_registration_number: values.tax_registration_number || undefined,
          use_company_address: values.use_company_address,
          address: draft?.company?.address ?? { line1: null, line2: null, city: null, state: null, postal_code: null, country: null },
          payment_method: values.payment_method,
        },
        step_states: { billing: 'complete', payment: 'in_progress' },
        current_step: 'payment',
      },
      { immediate: true },
    );
    router.push('/onboarding/payment');
  }

  return (
    <OnboardingStepShell
      title={t('ob.billing.title')}
      description="Where should we send invoices? No real payment details are collected."
      back_href="/onboarding/review"
      on_next={on_next}
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={t('ob.billing.name')} is_required>
            <TextInput value={values.billing_name} onChange={(e) => set_values((v) => ({ ...v, billing_name: e.target.value }))} />
          </FormField>
          <FormField label={t('ob.billing.email')} is_required>
            <TextInput type="email" is_ltr_field value={values.billing_email} onChange={(e) => set_values((v) => ({ ...v, billing_email: e.target.value }))} />
          </FormField>
        </div>
        <FormField label={t('ob.billing.tax_number')} hint={t('common.optional')}>
          <TextInput is_ltr_field value={values.tax_registration_number} onChange={(e) => set_values((v) => ({ ...v, tax_registration_number: e.target.value }))} />
        </FormField>
        <Checkbox
          id="use_company_address"
          checked={values.use_company_address}
          onCheckedChange={(v) => set_values((s) => ({ ...s, use_company_address: v }))}
          label={t('ob.billing.use_company_address')}
        />

        <div className="pt-2">
          <p className="mb-2 text-sm font-medium text-fg">Payment method</p>
          <RadioGroup
            name="payment_method"
            variant="card"
            value={values.payment_method}
            onValueChange={(v) => set_values((s) => ({ ...s, payment_method: v as typeof s.payment_method }))}
            options={[
              { value: 'card', label: 'Credit / debit card', description: 'Pay instantly with a card.' },
              { value: 'bank_transfer', label: 'Bank transfer', description: 'Receive bank details and activate on receipt.' },
              { value: 'provider', label: 'Configured provider', description: 'Use a pre-configured payment provider.' },
            ]}
          />
        </div>
      </div>
    </OnboardingStepShell>
  );
}
