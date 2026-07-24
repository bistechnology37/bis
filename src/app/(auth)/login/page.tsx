'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Building2, Users, ShieldCheck } from 'lucide-react';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { PasswordInput } from '@/components/forms/password_input';
import { Checkbox } from '@/components/forms/checkbox';
import { Button } from '@/components/ui/button';
import { AppLogo } from '@/components/ui/app_logo';
import { SocialButtons, AuthDivider } from '@/features/auth/social_buttons';
import { useTranslation } from '@/localization/i18n';
import { authentication_service } from '@/services';
import { account_repository } from '@/repositories';
import { use_session_store } from '@/state/session_store';
import { toast } from '@/state/toast_store';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const sign_in_as = use_session_store((s) => s.sign_in_as);
  const [is_submitting, set_submitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: true },
  });

  async function on_submit(values: FormValues) {
    set_submitting(true);
    const result = await authentication_service.sign_in(values.email, values.password);
    set_submitting(false);
    if (!result.ok) {
      toast.error('Sign in failed', result.error.message);
      return;
    }
    sign_in_as(result.data.person_id);
    router.push('/dashboard');
  }

  // Demo convenience: fill the seeded Organization Owner credentials.
  function fill_demo() {
    const owner = account_repository.find_where((a) => a.username === 'ahmed.hassan')[0];
    setValue('email', owner?.email ?? 'ahmed.hassan@mmc-group.example');
    setValue('password', 'demo-password');
  }

  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* ---------------- Brand panel (restrained, professional) ---------------- */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand p-10 text-on-brand lg:flex xl:p-12">
        <Link
          href="/packages"
          className="w-fit rounded-md focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
        >
          <AppLogo variant="on-dark" />
        </Link>

        <div className="max-w-md">
          <h2 className="font-heading text-3xl leading-tight">
            The operating system for multi-company enterprises.
          </h2>
          <ul className="mt-8 flex flex-col gap-4 text-sm text-on-brand/85">
            <li className="flex items-start gap-3">
              <Building2 className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
              Organizations, companies, branches and departments in one governed structure.
            </li>
            <li className="flex items-start gap-3">
              <Users className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
              People, memberships, roles and permissions — cleanly separated and auditable.
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
              Localised per company: currency, timezone, fiscal calendar and RTL.
            </li>
          </ul>
        </div>

        {/* Enterprise trust row */}
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-on-brand/15 pt-6 text-xs font-medium uppercase tracking-wider text-on-brand/55">
            <span>ISO 27001</span>
            <span>SOC 2</span>
            <span>GDPR</span>
            <span>PDPL</span>
          </div>
          <p className="mt-4 text-xs text-on-brand/50">
            Frontend demonstration with mock data. No real accounts or payments are created.
          </p>
        </div>
      </aside>

      {/* ---------------- Sign-in form ---------------- */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 lg:hidden">
            <AppLogo />
          </div>

          <p className="font-heading text-2xs uppercase tracking-wider text-accent-text">
            {t('auth.welcome_back')}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-fg">{t('auth.login_title')}</h1>
          <p className="mt-1.5 text-sm text-fg-secondary">
            {t('auth.no_account')}{' '}
            <Link href="/signup" className="font-medium text-fg-link hover:text-fg-link-hover">
              {t('packages.get_started')}
            </Link>
          </p>

          {/* Single sign-on */}
          <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-stroke bg-surface-subtle px-4 py-5">
            <p className="font-heading text-sm text-fg">{t('auth.sso')}</p>
            <SocialButtons onComplete={() => router.push('/dashboard')} />
          </div>

          <AuthDivider label={t('auth.or') + ' ' + t('auth.sign_in').toLowerCase()} />

          <form onSubmit={handleSubmit(on_submit)} className="flex flex-col gap-4" noValidate>
            <FormField label={t('auth.email')} is_required error={errors.email?.message}>
              <TextInput
                type="email"
                autoComplete="email"
                is_ltr_field
                placeholder="you@company.com"
                {...register('email')}
              />
            </FormField>
            <FormField label={t('auth.password')} is_required error={errors.password?.message}>
              <PasswordInput autoComplete="current-password" {...register('password')} />
            </FormField>
            <div className="flex items-center justify-between">
              <Checkbox
                id="remember"
                checked={watch('remember')}
                onCheckedChange={(v) => setValue('remember', v)}
                label={t('auth.remember_me')}
              />
              <Link
                href="/forgot_password"
                className="text-sm font-medium text-fg-link hover:text-fg-link-hover"
              >
                {t('auth.forgot_password')}
              </Link>
            </div>
            <Button type="submit" size="lg" is_full_width is_loading={is_submitting}>
              {t('auth.sign_in')}
            </Button>
          </form>

          {/* Demo affordance — this is a demonstration build. */}
          <button
            type="button"
            onClick={fill_demo}
            className="mt-4 flex w-full items-center justify-between rounded-lg border border-dashed border-stroke bg-surface-subtle px-3 py-2.5 text-start transition-colors hover:border-brand-border hover:bg-brand-subtle"
          >
            <span className="text-xs text-fg-secondary">{t('common.demo_data')} · Organization Owner</span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-text">
              Fill credentials
              <ArrowRight className="rtl-flip size-3.5" aria-hidden />
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
