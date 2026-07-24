import type { Result } from '@/types';
import { fail, service_error } from '@/types';
import { account_repository } from '@/repositories';
import { mock_call } from './mock_call';

// Mock authentication. NOT real security — no password hashing, no tokens.
// Passwords are never stored; the demo accepts any non-empty password for a
// known seeded email. The real flow will call the BIS_authentication service.
export const authentication_service = {
  async sign_in(email: string, password: string): Promise<Result<{ person_id: string }>> {
    return mock_call(
      () => {
        const account = account_repository.find_where(
          (a) => a.email.toLowerCase() === email.toLowerCase(),
        )[0];
        if (!account || !password) {
          throw new Error('Invalid email or password.');
        }
        return { person_id: account.person_id };
      },
      { is_mutation: true },
    ).then((result) =>
      result.ok
        ? result
        : fail(service_error('unauthorized', 'Invalid email or password.')),
    );
  },

  async request_password_reset(_email: string): Promise<Result<{ sent: true }>> {
    // Always report success to avoid leaking which emails exist.
    return mock_call(() => ({ sent: true as const }), { is_mutation: true });
  },

  async reset_password(_token: string, password: string): Promise<Result<{ reset: true }>> {
    if (password.length < 8) {
      return fail(service_error('validation_failed', 'Password does not meet the policy.'));
    }
    return mock_call(() => ({ reset: true as const }), { is_mutation: true });
  },

  // Social sign-in placeholders: simulate identity retrieval, returning the
  // profile fields a provider would hand back so the UI can collect the rest.
  async social_identity(
    provider: 'google' | 'apple' | 'facebook' | 'sso' | 'microsoft',
  ): Promise<Result<{ email: string; first_name: string; last_name: string; provider: string }>> {
    return mock_call(
      () => ({
        email: `demo.${provider}@example.com`,
        first_name: 'Demo',
        last_name: provider.charAt(0).toUpperCase() + provider.slice(1),
        provider,
      }),
      { is_mutation: true },
    );
  },
};
