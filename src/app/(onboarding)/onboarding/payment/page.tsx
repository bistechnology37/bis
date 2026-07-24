'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, CreditCard } from 'lucide-react';
import { OnboardingStepShell } from '@/components/onboarding/onboarding_step_shell';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Card, CardContent } from '@/components/ui/card';
import { Alert } from '@/components/feedback/alert';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { package_service } from '@/services';
import { format_currency } from '@/localization/formatters';

export default function PaymentStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const [amount, set_amount] = useState<number | null>(null);

  useEffect(() => {
    if (draft?.package_id) {
      package_service.get(draft.package_id).then((p) => {
        if (p) set_amount(draft.billing_cycle === 'annual' ? p.annual_price : p.monthly_price);
      });
    }
  }, [draft?.package_id, draft?.billing_cycle]);

  const method = draft?.billing?.payment_method ?? 'card';

  return (
    <OnboardingStepShell
      variant="plain"
      title={t('ob.payment.title')}
      description="Review the summary and pay to activate your workspace."
      back_href="/onboarding/billing"
      on_next={() => router.push('/onboarding/payment_processing')}
      next_label={t('ob.payment.pay_now')}
    >
      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-fg-secondary">Amount due today</p>
              <p className="text-2xl font-semibold text-fg tabular-nums">
                {amount !== null ? format_currency(amount, { currency: draft?.currency, decimal_precision: 2 }) : '—'}
              </p>
            </div>
            <Badge tone="brand" className="capitalize">{draft?.billing_cycle}</Badge>
          </CardContent>
        </Card>

        <Alert tone="warning" title={t('ob.payment.demo_only')}>
          This is a simulated payment form. Do not enter real card details — nothing is transmitted or stored.
        </Alert>

        {method === 'card' ? (
          <Card>
            <CardContent className="flex flex-col gap-4">
              <FormField label="Name on card">
                <TextInput placeholder="Demo Cardholder" autoComplete="off" />
              </FormField>
              <FormField label="Card number">
                <TextInput is_ltr_field placeholder="4242 4242 4242 4242" inputMode="numeric" autoComplete="off" start_adornment={<CreditCard className="size-4" />} />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Expiry">
                  <TextInput is_ltr_field placeholder="MM / YY" autoComplete="off" />
                </FormField>
                <FormField label="CVC">
                  <TextInput is_ltr_field placeholder="123" autoComplete="off" />
                </FormField>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-fg-tertiary">
                <Lock className="size-3.5" aria-hidden /> Use the Demo panel to choose the payment outcome.
              </p>
            </CardContent>
          </Card>
        ) : method === 'bank_transfer' ? (
          <Alert tone="info" title="Bank transfer">
            Bank details will be shown after you confirm. Your workspace activates when the transfer is received.
          </Alert>
        ) : (
          <Alert tone="info" title="Configured provider">
            You’ll be redirected to your configured payment provider to complete the transaction.
          </Alert>
        )}
      </div>
    </OnboardingStepShell>
  );
}
