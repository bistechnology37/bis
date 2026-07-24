'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { useTranslation } from '@/localization/i18n';
import { authentication_service } from '@/services';
import { toast } from '@/state/toast_store';

// Official Microsoft brand mark. A third-party logo asset — its brand colours
// are intentionally fixed (not theme tokens); do not tokenise a vendor logo.
function MicrosoftLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 21 21" className={className} aria-hidden focusable="false">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

type Identity = { email: string; first_name: string; last_name: string; provider: string };

// Single sign-on. Per the approved flow only Microsoft SSO is offered, rendered
// as an icon button. It simulates identity retrieval, then hands the returned
// profile to onComplete so the caller can prefill / collect any missing fields.
export function SocialButtons({ onComplete }: { onComplete?: (identity: Identity) => void }) {
  const { t } = useTranslation();
  const [is_pending, set_pending] = useState(false);

  async function handle() {
    set_pending(true);
    const result = await authentication_service.social_identity('microsoft');
    set_pending(false);
    if (result.ok) {
      toast.info(t('auth.continue_microsoft'), t('ob.account.subtitle'));
      onComplete?.(result.data);
    } else {
      toast.error('Could not sign in', result.error.message);
    }
  }

  const label = t('auth.continue_microsoft');

  return (
    <div className="flex flex-col items-center gap-2">
      <Tooltip content={label}>
        <button
          type="button"
          onClick={handle}
          disabled={is_pending}
          aria-label={label}
          aria-busy={is_pending || undefined}
          className="inline-flex size-12 items-center justify-center rounded-lg border border-stroke bg-surface transition-colors hover:border-brand-border hover:bg-brand-subtle focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:opacity-60"
        >
          {is_pending ? (
            <Loader2 className="size-5 animate-spin text-fg-tertiary" aria-hidden />
          ) : (
            <MicrosoftLogo className="size-5" />
          )}
        </button>
      </Tooltip>
      <span className="text-xs text-fg-tertiary">{t('auth.sso_hint')}</span>
    </div>
  );
}

export function AuthDivider({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-fg-tertiary">
      <span className="h-px flex-1 bg-stroke-subtle" />
      {label ?? t('auth.or')}
      <span className="h-px flex-1 bg-stroke-subtle" />
    </div>
  );
}
