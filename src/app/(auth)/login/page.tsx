'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { PasswordInput } from '@/components/forms/password_input';
import { Checkbox } from '@/components/forms/checkbox';
import { Button } from '@/components/ui/button';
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

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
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
    <div>
      <h1 className="text-2xl font-semibold text-fg">{t('auth.login_title')}</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">
        {t('auth.no_account')}{' '}
        <Link href="/packages" className="font-medium text-fg-link hover:text-fg-link-hover">
          {t('packages.get_started')}
        </Link>
      </p>

      <form onSubmit={handleSubmit(on_submit)} className="mt-8 flex flex-col gap-4" noValidate>
        <FormField label={t('auth.email')} is_required error={errors.email?.message}>
          <TextInput type="email" autoComplete="email" is_ltr_field placeholder="you@company.com" {...register('email')} />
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
          <Link href="/forgot_password" className="text-sm font-medium text-fg-link hover:text-fg-link-hover">
            {t('auth.forgot_password')}
          </Link>
        </div>
        <Button type="submit" is_full_width is_loading={is_submitting}>
          {t('auth.sign_in')}
        </Button>
      </form>

      <button type="button" onClick={fill_demo} className="mt-3 text-xs text-fg-tertiary underline-offset-2 hover:underline">
        Use demo credentials
      </button>

      <AuthDivider />
      <SocialButtons onComplete={() => router.push('/dashboard')} />
    </div>
  );
}
