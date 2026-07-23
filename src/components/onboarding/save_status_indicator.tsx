'use client';

import { Check, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { use_onboarding_store } from '@/state/onboarding_store';
import { useTranslation } from '@/localization/i18n';

// Reflects the autosave lifecycle: saving / saved / error(offline).
export function SaveStatusIndicator() {
  const status = use_onboarding_store((s) => s.save_status);
  const { t } = useTranslation();

  if (status === 'idle') return null;

  const config = {
    saving: { icon: <Loader2 className="size-3.5 animate-spin" />, label: t('save.saving'), cls: 'text-fg-tertiary' },
    saved: { icon: <Check className="size-3.5" />, label: t('save.saved'), cls: 'text-success-text' },
    error: { icon: <CloudOff className="size-3.5" />, label: t('save.failed'), cls: 'text-danger-text' },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${config.cls}`} role="status" aria-live="polite">
      {config.icon}
      {config.label}
    </span>
  );
}
