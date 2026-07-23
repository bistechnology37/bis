'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from '@/components/forms/form_field';
import { PasswordInput } from '@/components/forms/password_input';
import { Button } from '@/components/ui/button';
import { PasswordPolicyHints } from '@/features/auth/password_policy';
import { useTranslation } from '@/localization/i18n';
import { authentication_service } from '@/services';
import { toast } from '@/state/toast_store';

const schema = z
  .object({
    password: z.string().min(10, 'Use at least 10 characters'),
    confirm_password: z.string(),
  })
  .refine((v) => v.password === v.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });
type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [is_submitting, set_submitting] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirm_password: '' },
  });

  async function on_submit(values: FormValues) {
    set_submitting(true);
    const result = await authentication_service.reset_password('mock-token', values.password);
    set_submitting(false);
    if (!result.ok) {
      toast.error('Could not reset password', result.error.message);
      return;
    }
    toast.success('Password updated', 'You can now sign in with your new password.');
    router.push('/login');
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-fg">Choose a new password</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">Your new password must meet the policy below.</p>
      <form onSubmit={handleSubmit(on_submit)} className="mt-8 flex flex-col gap-4" noValidate>
        <FormField label={t('auth.password')} is_required error={errors.password?.message}>
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </FormField>
        <PasswordPolicyHints value={watch('password')} />
        <FormField label={t('auth.confirm_password')} is_required error={errors.confirm_password?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirm_password')} />
        </FormField>
        <Button type="submit" is_full_width is_loading={is_submitting}>
          Update password
        </Button>
      </form>
      <Button variant="link" as_child className="mt-4">
        <Link href="/login">{t('auth.sign_in')}</Link>
      </Button>
    </div>
  );
}
