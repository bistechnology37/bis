'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';

export default function VerifySuccessPage() {
  const { t } = useTranslation();
  return (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-subtle text-success-icon">
        <CheckCircle2 className="size-7" aria-hidden />
      </span>
      <h1 className="mt-5 text-2xl font-semibold text-fg">{t('ob.verify.success')}</h1>
      <p className="mt-2 text-sm text-fg-secondary">{t('ob.verify.success_body')}</p>
      <Button is_full_width className="mt-8" as_child>
        <Link href="/onboarding/organization">{t('common.continue')}</Link>
      </Button>
    </div>
  );
}
