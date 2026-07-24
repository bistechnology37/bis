'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { PasswordInput } from '@/components/forms/password_input';
import { Select } from '@/components/forms/select';
import { Checkbox } from '@/components/forms/checkbox';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/alert';
import { PasswordPolicyHints } from '@/features/auth/password_policy';
import { SocialButtons, AuthDivider } from '@/features/auth/social_buttons';
import { useTranslation } from '@/localization/i18n';
import { registration_service } from '@/services';
import { use_onboarding_store } from '@/state/onboarding_store';
import { COUNTRIES, LANGUAGES } from '@/config/reference_data';
import { evaluate_password } from '@/config/password_policy';

// Names accept Unicode letters, spaces, apostrophes and hyphens (not ASCII-only).
const name_field = z
  .string()
  .min(1, 'Required')
  .regex(/^[\p{L}\p{M}][\p{L}\p{M} '-]*$/u, 'Use letters only');

const schema = z
  .object({
    first_name: name_field,
    middle_name: z.string().regex(/^[\p{L}\p{M} '-]*$/u, 'Use letters only').optional().or(z.literal('')),
    last_name: name_field,
    email: z.string().email('Enter a valid email address'),
    username: z.string().min(3, 'At least 3 characters').optional().or(z.literal('')),
    mobile_country_code: z.string().min(1, 'Required'),
    mobile_number: z.string().min(5, 'Enter a valid number').regex(/^[0-9 ]+$/, 'Digits only'),
    password: z.string().refine((v) => evaluate_password(v).is_valid, 'Password does not meet the policy'),
    confirm_password: z.string(),
    preferred_language: z.string().min(1, 'Required'),
    country: z.string().min(1, 'Required'),
    city: z.string().min(1, 'Required'),
    terms_accepted: z.literal(true, { message: 'You must accept the terms to continue' }),
    marketing_consent: z.boolean().optional(),
  })
  .refine((v) => v.password === v.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const load = use_onboarding_store((s) => s.load);
  const [is_submitting, set_submitting] = useState(false);
  const [email_conflict, set_email_conflict] = useState<string | null>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: '', last_name: '', email: '', mobile_country_code: '+971', mobile_number: '',
      password: '', confirm_password: '', preferred_language: 'en', country: 'AE', city: '',
      terms_accepted: false as unknown as true, marketing_consent: false,
    },
  });

  useEffect(() => {
    void load();
  }, [load]);

  // Prefill from any saved draft (resume) or social identity.
  useEffect(() => {
    if (draft?.account) {
      const a = draft.account;
      if (a.first_name) setValue('first_name', a.first_name);
      if (a.last_name) setValue('last_name', a.last_name);
      if (a.email) setValue('email', a.email);
    }
  }, [draft, setValue]);

  async function on_submit(values: FormValues) {
    set_submitting(true);
    set_email_conflict(null);
    const availability = await registration_service.check_email_available(values.email);
    if (availability.ok && !availability.data.available) {
      set_email_conflict(values.email);
      set_submitting(false);
      return;
    }
    // Persist safe fields only (never the password) to the resumable draft.
    patch(
      {
        account: {
          first_name: values.first_name,
          middle_name: values.middle_name || undefined,
          last_name: values.last_name,
          email: values.email,
          username: values.username || undefined,
          mobile_country_code: values.mobile_country_code,
          mobile_number: values.mobile_number,
          preferred_language: values.preferred_language,
          country: values.country,
          city: values.city,
          terms_accepted: values.terms_accepted,
          marketing_consent: values.marketing_consent,
          auth_provider: 'email',
        },
        step_states: { account: 'complete', verify_email: 'in_progress' },
        current_step: 'verify_email',
      },
      { immediate: true },
    );
    await registration_service.send_verification(values.email);
    set_submitting(false);
    router.push('/verify_email/pending');
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-fg">{t('auth.signup_title')}</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">{t('ob.account.subtitle')}</p>

      {email_conflict ? (
        <Alert
          tone="warning"
          title={t('ob.account.exists')}
          className="mt-5"
          actions={
            <Button size="sm" variant="secondary" as_child>
              <Link href="/login">{t('auth.sign_in')}</Link>
            </Button>
          }
        >
          <span dir="ltr">{email_conflict}</span> already has an account.
        </Alert>
      ) : null}

      {/* Single sign-on first — the fastest path for enterprise accounts. */}
      <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-stroke bg-surface-subtle px-4 py-5">
        <p className="font-heading text-sm text-fg">{t('auth.sso')}</p>
        <SocialButtons
          onComplete={(identity) => {
            setValue('first_name', identity.first_name);
            setValue('last_name', identity.last_name);
            setValue('email', identity.email);
          }}
        />
      </div>

      <AuthDivider label={t('auth.or_email')} />

      <form onSubmit={handleSubmit(on_submit)} className="flex flex-col gap-6" noValidate>
        <FormSection title={t('ob.account.section_identity')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t('ob.account.first_name')} is_required error={errors.first_name?.message}>
              <TextInput autoComplete="given-name" {...register('first_name')} />
            </FormField>
            <FormField label={t('ob.account.last_name')} is_required error={errors.last_name?.message}>
              <TextInput autoComplete="family-name" {...register('last_name')} />
            </FormField>
          </div>
          <FormField label={t('ob.account.middle_name')} hint={t('common.optional')} error={errors.middle_name?.message}>
            <TextInput autoComplete="additional-name" {...register('middle_name')} />
          </FormField>
        </FormSection>

        <FormSection title={t('ob.account.section_signin')}>
          <FormField label={t('auth.email')} is_required error={errors.email?.message}>
            <TextInput type="email" autoComplete="email" is_ltr_field placeholder="you@company.com" {...register('email')} />
          </FormField>
          <FormField label={t('ob.account.username')} hint={t('common.optional')} error={errors.username?.message}>
            <TextInput autoComplete="username" is_ltr_field {...register('username')} />
          </FormField>
          <FormField label={t('auth.password')} is_required error={errors.password?.message}>
            <PasswordInput autoComplete="new-password" {...register('password')} />
          </FormField>
          <PasswordPolicyHints value={watch('password')} />
          <FormField label={t('auth.confirm_password')} is_required error={errors.confirm_password?.message}>
            <PasswordInput autoComplete="new-password" {...register('confirm_password')} />
          </FormField>
        </FormSection>

        <FormSection title={t('ob.account.section_contact')}>
          <FormField label={t('ob.account.mobile')} is_required error={errors.mobile_number?.message}>
            <div className="flex gap-2">
              <select
                aria-label="Country code"
                className="h-[var(--control-height-lg)] w-28 shrink-0 rounded-lg border border-input-border bg-input px-2 text-base text-input-text focus-visible:outline-none"
                {...register('mobile_country_code')}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.dial_code}>
                    {c.code} {c.dial_code}
                  </option>
                ))}
              </select>
              <TextInput type="tel" is_ltr_field placeholder="50 123 4567" className="flex-1" {...register('mobile_number')} />
            </div>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t('ob.account.country')} is_required error={errors.country?.message}>
              <Select options={COUNTRIES.map((c) => ({ value: c.code, label: c.name }))} {...register('country')} />
            </FormField>
            <FormField label={t('ob.account.city')} is_required error={errors.city?.message}>
              <TextInput autoComplete="address-level2" {...register('city')} />
            </FormField>
          </div>
          <FormField label={t('ob.account.preferred_language')} is_required error={errors.preferred_language?.message}>
            <Select
              options={LANGUAGES.map((l) => ({ value: l.code, label: `${l.name} — ${l.native_name}` }))}
              {...register('preferred_language')}
            />
          </FormField>
        </FormSection>

        <div className="flex flex-col gap-3">
          <Checkbox
            id="terms"
            checked={watch('terms_accepted')}
            onCheckedChange={(v) => setValue('terms_accepted', v as true, { shouldValidate: true })}
            label={t('ob.account.terms')}
          />
          {errors.terms_accepted ? (
            <p className="text-xs font-medium text-danger-text">{errors.terms_accepted.message}</p>
          ) : null}
          <Checkbox
            id="marketing"
            checked={watch('marketing_consent')}
            onCheckedChange={(v) => setValue('marketing_consent', v)}
            label={t('ob.account.marketing')}
          />
        </div>

        <Button type="submit" size="lg" is_full_width is_loading={is_submitting}>
          {t('auth.sign_up')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-fg-secondary">
        {t('auth.have_account')}{' '}
        <Link href="/login" className="font-medium text-fg-link hover:text-fg-link-hover">
          {t('auth.sign_in')}
        </Link>
      </p>
    </div>
  );
}

// Light section grouping for the long registration form — improves scannability.
function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="font-heading text-2xs uppercase tracking-wider text-fg-tertiary">{title}</span>
        <span className="h-px flex-1 bg-stroke-subtle" />
      </div>
      {children}
    </section>
  );
}
