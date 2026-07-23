import type { BillingRecord, ListQuery, Paginated, PaymentAttempt, PaymentOutcome, Result } from '@/types';
import { fail, ok, service_error } from '@/types';
import { base_record } from '@/mock/factories';
import { generate_reference, generate_uuid } from '@/lib/ids';
import { get_controls, simulate_latency } from '@/mock/controls';
import { SEED_SUBSCRIPTION } from '@/mock/seed';

// Payment simulation. NEVER collects or stores real card details. The next
// outcome is chosen in the demo panel. An idempotency key prevents duplicate
// submissions being treated as separate charges.
const PROCESSED_KEYS = new Set<string>();

export const billing_service = {
  async submit_payment(input: {
    idempotency_key: string;
    registration_reference: string;
    amount: number;
    currency: string;
    method: 'card' | 'bank_transfer' | 'provider';
  }): Promise<Result<PaymentAttempt>> {
    // Idempotency: replay the same key => same successful attempt, no re-charge.
    if (PROCESSED_KEYS.has(input.idempotency_key)) {
      return ok(build_attempt(input, 'success'));
    }

    await simulate_latency(2.2); // payment feels slower than a normal call
    const outcome = get_controls().next_payment;
    const attempt = build_attempt(input, outcome);

    if (outcome === 'success' || outcome === 'success_activation_delayed') {
      PROCESSED_KEYS.add(input.idempotency_key);
      return ok(attempt);
    }

    const error_map: Partial<Record<PaymentOutcome, Parameters<typeof service_error>>> = {
      declined: ['payment_declined', 'Your payment was declined. Please try another method.'],
      cancelled: ['payment_cancelled', 'The payment was cancelled.'],
      pending: ['payment_pending', 'Your payment is pending confirmation.'],
      unknown: ['payment_unknown', 'We could not confirm your payment status.'],
      network_error: ['network_error', 'The connection was interrupted during payment.'],
    };
    const args = error_map[outcome];
    return fail(service_error(...(args ?? (['unknown', 'Payment failed.'] as Parameters<typeof service_error>))));
  },

  async list_history(_query: ListQuery = {}): Promise<Paginated<BillingRecord>> {
    await simulate_latency(0.6);
    const items: BillingRecord[] = [0, 1, 2].map((i) => ({
      ...base_record({ id: `bill-${i}` }),
      code: `INV-${String(1000 + i)}`,
      subscription_id: SEED_SUBSCRIPTION.id,
      amount: SEED_SUBSCRIPTION.amount,
      currency: SEED_SUBSCRIPTION.currency,
      billing_status: i === 0 ? 'paid' : 'paid',
      issued_at: new Date(Date.now() - i * 365 * 86400000).toISOString(),
      period_label: `${2026 - i}`,
    }));
    return { items, total: items.length, page: 1, page_size: 10 };
  },
};

function build_attempt(
  input: { idempotency_key: string; registration_reference: string; amount: number; currency: string; method: 'card' | 'bank_transfer' | 'provider' },
  outcome: PaymentOutcome,
): PaymentAttempt {
  return {
    ...base_record({ id: generate_uuid() }),
    reference: generate_reference('PAY'),
    idempotency_key: input.idempotency_key,
    registration_reference: input.registration_reference,
    amount: input.amount,
    currency: input.currency,
    method: input.method,
    outcome,
  };
}
