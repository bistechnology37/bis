'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';

export default function PaymentSuccessPage() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-success-subtle text-success-icon">
        <CheckCircle2 className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-semibold text-fg">{t('ob.payment.success')}</h1>
      <p className="mt-2 text-sm text-fg-secondary">
        Thank you. We’ll now provision your workspace — this usually takes under a minute.
      </p>
      <Button className="mt-8" is_full_width as_child>
        <Link href="/onboarding/provisioning">{t('common.continue')}</Link>
      </Button>
    </div>
  );
}
