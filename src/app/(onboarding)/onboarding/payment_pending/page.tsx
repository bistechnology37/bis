'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Clock, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';

function PendingContent() {
  const { t } = useTranslation();
  const is_unknown = useSearchParams().get('unknown') === '1';

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-warning-subtle text-warning-icon">
        {is_unknown ? <HelpCircle className="size-8" aria-hidden /> : <Clock className="size-8" aria-hidden />}
      </span>
      <h1 className="mt-6 text-2xl font-semibold text-fg">
        {is_unknown ? 'We couldn’t confirm your payment' : t('ob.payment.pending')}
      </h1>
      <p className="mt-2 text-sm text-fg-secondary">
        {is_unknown
          ? 'Your payment status is unknown. We’ll email you once it resolves — no duplicate charge will be made.'
          : 'Your payment is being confirmed. This can take a few minutes for bank transfers.'}
      </p>
      <div className="mt-8 flex w-full flex-col gap-3">
        <Button is_full_width as_child>
          <Link href="/onboarding/payment_processing">Check status again</Link>
        </Button>
        <Button variant="link" as_child>
          <Link href="/onboarding/payment">Try a different method</Link>
        </Button>
      </div>
    </div>
  );
}

export default function PaymentPendingPage() {
  return (
    <Suspense fallback={null}>
      <PendingContent />
    </Suspense>
  );
}
