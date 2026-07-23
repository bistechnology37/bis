'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { package_service, billing_service } from '@/services';

// Performs the (idempotent) payment call and routes to the outcome screen.
export default function PaymentProcessingPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const patch = use_onboarding_store((s) => s.patch);
  const has_started = useRef(false);
  const [status_line, set_status_line] = useState('Contacting payment provider…');

  useEffect(() => {
    if (!draft || has_started.current) return;
    has_started.current = true;

    (async () => {
      const pkg = draft.package_id ? await package_service.get(draft.package_id) : null;
      const amount = pkg ? (draft.billing_cycle === 'annual' ? pkg.annual_price : pkg.monthly_price) : 0;
      set_status_line('Authorizing payment…');

      const result = await billing_service.submit_payment({
        // Stable key derived from the registration reference => no double charge.
        idempotency_key: `pay-${draft.reference}`,
        registration_reference: draft.reference,
        amount,
        currency: draft.currency,
        method: draft.billing?.payment_method ?? 'card',
      });

      if (result.ok) {
        patch({ step_states: { payment: 'complete', provisioning: 'in_progress' } }, { immediate: true });
        router.replace('/onboarding/payment_success');
        return;
      }
      const code = result.error.code;
      if (code === 'payment_pending') router.replace('/onboarding/payment_pending');
      else if (code === 'payment_unknown') router.replace('/onboarding/payment_pending?unknown=1');
      else router.replace(`/onboarding/payment_failed?reason=${code}`);
    })();
  }, [draft, patch, router]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <Loader2 className="size-10 animate-spin text-brand" aria-hidden />
      <h1 className="mt-6 text-xl font-semibold text-fg">{t('ob.payment.processing')}</h1>
      <p className="mt-2 text-sm text-fg-secondary" role="status" aria-live="polite">{status_line}</p>
      <p className="mt-6 max-w-sm text-xs text-fg-tertiary">
        Please don’t close this window. If the connection drops, your payment is protected by an
        idempotency key — you won’t be charged twice.
      </p>
    </div>
  );
}
