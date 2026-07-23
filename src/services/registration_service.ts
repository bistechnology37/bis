import type { Result, VerificationOutcome } from '@/types';
import { fail, ok, service_error } from '@/types';
import { account_repository } from '@/repositories';
import { get_controls } from '@/mock/controls';
import { mock_call } from './mock_call';

// Registration + email verification. The next verification outcome is driven
// by the demo panel so presenters can walk every state.
export const registration_service = {
  async check_email_available(email: string): Promise<Result<{ available: boolean }>> {
    return mock_call(() => {
      const taken = account_repository.find_where(
        (a) => a.email.toLowerCase() === email.toLowerCase(),
      );
      return { available: taken.length === 0 };
    });
  },

  async check_username_available(username: string): Promise<Result<{ available: boolean }>> {
    return mock_call(() => {
      const taken = account_repository.find_where(
        (a) => (a.username ?? '').toLowerCase() === username.toLowerCase(),
      );
      return { available: taken.length === 0 };
    });
  },

  async send_verification(_email: string): Promise<Result<{ sent: true }>> {
    return mock_call(() => ({ sent: true as const }), { is_mutation: true });
  },

  async resend_verification(_email: string, attempt: number): Promise<Result<{ sent: true }>> {
    if (attempt > 3) {
      return fail(service_error('rate_limited', 'Too many attempts. Please wait before resending.'));
    }
    return mock_call(() => ({ sent: true as const }), { is_mutation: true });
  },

  // Resolve verification using the presenter-selected outcome.
  async verify(): Promise<Result<{ outcome: VerificationOutcome }>> {
    const outcome = get_controls().next_verification;
    return mock_call(() => {
      if (outcome === 'success') return { outcome };
      const messages: Record<VerificationOutcome, string> = {
        pending: 'Verification is still pending.',
        success: 'Verified.',
        expired: 'This verification link has expired.',
        invalid: 'This verification link is invalid.',
        already_used: 'This link has already been used.',
        wrong_account: 'This link belongs to a different account.',
        rate_limited: 'Too many attempts.',
      };
      throw new Error(messages[outcome]);
    }, { is_mutation: true }).then((r) =>
      r.ok ? r : fail(service_error('expired', r.error.message, { details: { outcome } })),
    );
  },
};
