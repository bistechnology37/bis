'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select } from '@/components/forms/select';
import { LogoUpload } from '@/components/forms/logo_upload';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import {
  COUNTRIES, CURRENCIES, TIMEZONES, LANGUAGES, ORGANIZATION_TYPES, INDUSTRIES,
  suggest_locale_from_country,
} from '@/config/reference_data';

const schema = z.object({
  name: z.string().min(2, 'Enter your organization name'),
  organization_type: z.string().min(1, 'Select a type'),
  industry: z.string().min(1, 'Select an industry'),
  country: z.string().min(1, 'Select a country'),
  default_currency: z.string().min(1, 'Select a currency'),
  default_language: z.string().min(1, 'Select a language'),
  timezone: z.string().min(1, 'Select a timezone'),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  tax_number: z.string().optional(),
  registration_number: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function OrganizationStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '', organization_type: '', industry: '', country: 'AE',
      default_currency: 'AED', default_language: 'en', timezone: 'Asia/Dubai',
      website: '', tax_number: '', registration_number: '',
    },
  });

  useEffect(() => {
    if (draft?.organization) {
      const o = draft.organization;
      (Object.keys(o) as (keyof typeof o)[]).forEach((k) => {
        if (o[k] !== undefined && k !== 'logo_url') setValue(k as keyof FormValues, o[k] as string);
      });
    }
  }, [draft, setValue]);

  // Country drives editable locale suggestions.
  function on_country_change(country_code: string) {
    setValue('country', country_code);
    const suggestion = suggest_locale_from_country(country_code);
    if (suggestion) {
      setValue('default_currency', suggestion.currency);
      setValue('timezone', suggestion.timezone);
      setValue('default_language', suggestion.default_language);
    }
  }

  function on_submit(values: FormValues) {
    patch(
      {
        organization: { ...values, logo_url: draft?.organization?.logo_url ?? null },
        regional: {
          currency: values.default_currency,
          timezone: values.timezone,
          default_language: values.default_language,
          ui_direction: suggest_locale_from_country(values.country)?.ui_direction ?? 'ltr',
        },
        step_states: { organization: 'complete', company_setup: 'in_progress' },
        current_step: 'company_setup',
      },
      { immediate: true },
    );
    router.push('/onboarding/company_setup');
  }

  return (
    <OnboardingStepShell
      title={t('ob.org.title')}
      description={t('ob.org.subtitle')}
      back_href="/verify_email/success"
      on_next={handleSubmit(on_submit)}
    >
      <form onSubmit={handleSubmit(on_submit)} className="flex flex-col gap-4" noValidate>
        <FormField label={t('ob.org.name')} is_required error={errors.name?.message}>
          <TextInput {...register('name')} placeholder="e.g. MMC Group" />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={t('ob.org.type')} is_required error={errors.organization_type?.message}>
            <Select placeholder="Select…" options={ORGANIZATION_TYPES.map((o) => ({ value: o, label: o }))} {...register('organization_type')} />
          </FormField>
          <FormField label={t('ob.org.industry')} is_required error={errors.industry?.message}>
            <Select placeholder="Select…" options={INDUSTRIES.map((o) => ({ value: o, label: o }))} {...register('industry')} />
          </FormField>
        </div>

        <FormField label={t('ob.account.country')} is_required error={errors.country?.message} description="We’ll suggest currency, timezone and language — all editable below.">
          <Select
            options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))}
            value={watch('country')}
            onChange={(e) => on_country_change(e.target.value)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Default currency" is_required error={errors.default_currency?.message}>
            <Select options={CURRENCIES.map((c) => ({ value: c.code, label: c.code }))} {...register('default_currency')} />
          </FormField>
          <FormField label="Default language" is_required error={errors.default_language?.message}>
            <Select options={LANGUAGES.map((l) => ({ value: l.code, label: l.name }))} {...register('default_language')} />
          </FormField>
          <FormField label="Timezone" is_required error={errors.timezone?.message}>
            <Select options={TIMEZONES.map((tz) => ({ value: tz, label: tz }))} {...register('timezone')} />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Website" hint={t('common.optional')} error={errors.website?.message}>
            <TextInput is_ltr_field placeholder="https://" {...register('website')} />
          </FormField>
          <FormField label="Tax number" hint={t('common.optional')}>
            <TextInput is_ltr_field {...register('tax_number')} />
          </FormField>
        </div>
        <FormField label="Registration number" hint={t('common.optional')}>
          <TextInput is_ltr_field {...register('registration_number')} />
        </FormField>

        <LogoUpload
          label={t('ob.org.logo')}
          value={draft?.organization?.logo_url}
          onChange={(url) => patch({ organization: { logo_url: url } })}
        />
      </form>
    </OnboardingStepShell>
  );
}
