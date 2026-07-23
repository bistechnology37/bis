'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { AlertOctagon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/alert';
import { useTranslation } from '@/localization/i18n';

function ProvisioningErrorContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const stage = useSearchParams().get('stage') ?? undefined;

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-danger-subtle text-danger-icon">
        <AlertOctagon className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-semibold text-fg">{t('ob.provisioning.failed')}</h1>
      {stage ? (
        <p className="mt-2 text-sm text-fg-secondary">
          Setup stopped at: <span className="font-medium text-fg">{stage.replace(/_/g, ' ')}</span>.
        </p>
      ) : null}

      <Alert tone="success" className="mt-6 text-start" title="Your payment is safe">
        {t('ob.provisioning.payment_safe')}
      </Alert>

      <div className="mt-8 flex flex-col gap-3">
        <Button is_full_width onClick={() => router.replace('/onboarding/provisioning')}>
          {t('common.retry')}
        </Button>
        <Button variant="link" as_child>
          <Link href="/onboarding/resume">{t('save.resume_title')}</Link>
        </Button>
      </div>
      <p className="mt-4 text-xs text-fg-tertiary">
        Tip: clear the failure stage in the Demo panel before retrying.
      </p>
    </div>
  );
}

export default function ProvisioningErrorPage() {
  return (
    <Suspense fallback={null}>
      <ProvisioningErrorContent />
    </Suspense>
  );
}
