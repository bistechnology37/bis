'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertOctagon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';
import type { TranslationKey } from '@/localization/dictionaries';

const REASON_KEY: Record<string, TranslationKey> = {
  expired: 'ob.verify.expired',
  invalid: 'ob.verify.invalid',
  already_used: 'ob.verify.already_used',
  wrong_account: 'ob.verify.invalid',
  rate_limited: 'ob.verify.invalid',
};

function VerifyErrorContent() {
  const { t } = useTranslation();
  const params = useSearchParams();
  const reason = params.get('reason') ?? 'invalid';
  const message_key = REASON_KEY[reason] ?? 'ob.verify.invalid';

  return (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-danger-subtle text-danger-icon">
        <AlertOctagon className="size-7" aria-hidden />
      </span>
      <h1 className="mt-5 text-2xl font-semibold text-fg">{t(message_key)}</h1>
      {/* No account/membership details are exposed in verification errors. */}
      <p className="mt-2 text-sm text-fg-secondary">
        Request a new verification link and try again.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Button is_full_width as_child>
          <Link href="/verify_email/pending">Get a new link</Link>
        </Button>
        <Button variant="link" as_child>
          <Link href="/login">{t('auth.sign_in')}</Link>
        </Button>
      </div>
    </div>
  );
}

export default function VerifyErrorPage() {
  return (
    <Suspense fallback={null}>
      <VerifyErrorContent />
    </Suspense>
  );
}
