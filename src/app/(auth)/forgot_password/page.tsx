'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MailCheck, ArrowLeft } from 'lucide-react';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';
import { authentication_service } from '@/services';

const schema = z.object({ email: z.string().email('Enter a valid email address') });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [is_sent, set_sent] = useState(false);
  const [sent_to, set_sent_to] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  async function on_submit(values: FormValues) {
    await authentication_service.request_password_reset(values.email);
    set_sent_to(values.email);
    set_sent(true);
  }

  if (is_sent) {
    return (
      <div className="text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-subtle text-success-icon">
          <MailCheck className="size-6" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-fg">{t('auth.reset_sent')}</h1>
        <p className="mt-2 text-sm text-fg-secondary">
          If an account exists for <span dir="ltr" className="font-medium text-fg">{sent_to}</span>, a
          reset link is on its way.
        </p>
        <Button variant="link" as_child className="mt-6">
          <Link href="/login">
            <ArrowLeft className="me-1 size-4 rtl-flip" aria-hidden /> {t('auth.sign_in')}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-fg">{t('auth.reset_title')}</h1>
      <p className="mt-1.5 text-sm text-fg-secondary">
        Enter your email and we’ll send you a link to reset your password.
      </p>
      <form onSubmit={handleSubmit(on_submit)} className="mt-8 flex flex-col gap-4" noValidate>
        <FormField label={t('auth.email')} is_required error={errors.email?.message}>
          <TextInput type="email" autoComplete="email" is_ltr_field placeholder="you@company.com" {...register('email')} />
        </FormField>
        <Button type="submit" is_full_width is_loading={isSubmitting}>
          {t('auth.reset_send')}
        </Button>
      </form>
      <Button variant="link" as_child className="mt-4">
        <Link href="/login">
          <ArrowLeft className="me-1 size-4 rtl-flip" aria-hidden /> {t('auth.sign_in')}
        </Link>
      </Button>
    </div>
  );
}
