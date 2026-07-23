'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';

const REASON_TEXT: Record<string, string> = {
  payment_declined: 'Your payment was declined. Please try another card or method.',
  payment_cancelled: 'The payment was cancelled before it completed.',
  network_error: 'The connection was interrupted during payment. No charge was made.',
};

function FailedContent() {
  const { t } = useTranslation();
  const reason = useSearchParams().get('reason') ?? 'payment_declined';

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-danger-subtle text-danger-icon">
        <XCircle className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-semibold text-fg">{t('ob.payment.declined')}</h1>
      <p className="mt-2 text-sm text-fg-secondary">{REASON_TEXT[reason] ?? REASON_TEXT.payment_declined}</p>
      <p className="mt-3 text-xs text-fg-tertiary">
        Your registration and details are saved — you can retry without starting over.
      </p>
      <div className="mt-8 flex w-full flex-col gap-3">
        <Button is_full_width as_child>
          <Link href="/onboarding/payment">{t('common.retry')}</Link>
        </Button>
        <Button variant="link" as_child>
          <Link href="/onboarding/review">Review my details</Link>
        </Button>
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={null}>
      <FailedContent />
    </Suspense>
  );
}
