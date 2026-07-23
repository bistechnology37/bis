'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';
import { authentication_service } from '@/services';
import { toast } from '@/state/toast_store';

type Provider = 'google' | 'apple' | 'facebook' | 'sso';

// Social sign-in placeholders. They simulate identity retrieval, then hand the
// returned profile to onComplete so the caller can prefill / collect the rest.
export function SocialButtons({
  onComplete,
}: {
  onComplete?: (identity: { email: string; first_name: string; last_name: string; provider: string }) => void;
}) {
  const { t } = useTranslation();
  const [pending, set_pending] = useState<Provider | null>(null);

  async function handle(provider: Provider) {
    set_pending(provider);
    const result = await authentication_service.social_identity(provider);
    set_pending(null);
    if (result.ok) {
      toast.info(`Signed in with ${provider}`, 'Complete any missing details to continue.');
      onComplete?.(result.data);
    } else {
      toast.error('Could not sign in', result.error.message);
    }
  }

  const providers: { key: Provider; label: string }[] = [
    { key: 'google', label: t('auth.continue_google') },
    { key: 'apple', label: t('auth.continue_apple') },
    { key: 'facebook', label: t('auth.continue_facebook') },
    { key: 'sso', label: t('auth.continue_sso') },
  ];

  return (
    <div className="grid gap-2.5">
      {providers.map((p) => (
        <Button
          key={p.key}
          variant="secondary"
          is_full_width
          is_loading={pending === p.key}
          disabled={pending !== null}
          onClick={() => handle(p.key)}
        >
          {p.label}
        </Button>
      ))}
    </div>
  );
}

export function AuthDivider() {
  const { t } = useTranslation();
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-fg-tertiary">
      <span className="h-px flex-1 bg-stroke-subtle" />
      {t('auth.or')}
      <span className="h-px flex-1 bg-stroke-subtle" />
    </div>
  );
}
