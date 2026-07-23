'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MailCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { useTranslation } from '@/localization/i18n';
import { registration_service } from '@/services';
import { use_onboarding_store } from '@/state/onboarding_store';
import { RESEND_COUNTDOWN_SECONDS } from '@/config/constants';
import { toast } from '@/state/toast_store';

const email_schema = z.object({ email: z.string().email('Enter a valid email address') });

export default function VerifyPendingPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const load = use_onboarding_store((s) => s.load);

  const [countdown, set_countdown] = useState(RESEND_COUNTDOWN_SECONDS);
  const [attempts, set_attempts] = useState(1);
  const [is_verifying, set_verifying] = useState(false);
  const [is_change_open, set_change_open] = useState(false);

  const email = draft?.account?.email ?? '';

  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof email_schema>>({
    resolver: zodResolver(email_schema),
    defaultValues: { email },
  });

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    reset({ email });
  }, [email, reset]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => set_countdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  async function resend() {
    const result = await registration_service.resend_verification(email, attempts + 1);
    if (!result.ok) {
      toast.error('Please wait', result.error.message);
      return;
    }
    set_attempts((a) => a + 1);
    set_countdown(RESEND_COUNTDOWN_SECONDS);
    toast.success('Verification email resent');
  }

  // Uses the demo-panel outcome to resolve to success or an error state.
  async function simulate_click_link() {
    set_verifying(true);
    const result = await registration_service.verify();
    set_verifying(false);
    if (result.ok && result.data.outcome === 'success') {
      patch({ is_email_verified: true, step_states: { verify_email: 'complete' } }, { immediate: true });
      router.push('/verify_email/success');
    } else {
      const outcome = (result.ok ? result.data.outcome : result.error.details?.outcome) as string;
      router.push(`/verify_email/error?reason=${outcome ?? 'invalid'}`);
    }
  }

  function change_email(values: z.infer<typeof email_schema>) {
    patch({ account: { email: values.email } }, { immediate: true });
    set_change_open(false);
    set_countdown(RESEND_COUNTDOWN_SECONDS);
    void registration_service.send_verification(values.email);
    toast.success('Verification email sent', values.email);
  }

  return (
    <div className="text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
        <MailCheck className="size-6" aria-hidden />
      </span>
      <h1 className="mt-5 text-2xl font-semibold text-fg">{t('ob.verify.title')}</h1>
      <p className="mt-2 text-sm text-fg-secondary">
        {t('ob.verify.sent_to')}{' '}
        <span dir="ltr" className="font-medium text-fg">{email || 'your email'}</span>
      </p>

      <div className="mt-8 flex flex-col gap-3">
        {/* In a real app the user clicks the emailed link. Here they simulate it. */}
        <Button is_full_width is_loading={is_verifying} onClick={simulate_click_link}>
          I’ve verified my email
        </Button>
        <Button variant="secondary" is_full_width disabled={countdown > 0} onClick={resend}>
          {countdown > 0 ? t('ob.verify.resend_in', { seconds: countdown }) : t('ob.verify.resend')}
        </Button>
        <Button variant="link" onClick={() => set_change_open(true)}>
          {t('ob.verify.change_email')}
        </Button>
      </div>

      <p className="mt-6 text-xs text-fg-tertiary">
        Tip: use the Demo panel to choose the verification outcome (expired, invalid, already used…).
      </p>

      <Modal
        open={is_change_open}
        onOpenChange={set_change_open}
        title={t('ob.verify.change_email')}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => set_change_open(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSubmit(change_email)}>{t('common.save')}</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(change_email)} className="text-start">
          <FormField label={t('auth.email')} is_required error={errors.email?.message}>
            <TextInput type="email" is_ltr_field {...register('email')} />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
