'use client';

import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';

// Wraps a company field that may inherit its value from the organization.
// Shows an inheritance/customized badge and a restore action.
export function InheritanceField({
  label,
  is_inherited,
  can_restore,
  onRestore,
  children,
  error,
  is_required,
}: {
  label: string;
  is_inherited: boolean;
  can_restore: boolean;
  onRestore?: () => void;
  children: ReactNode;
  error?: string;
  is_required?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-fg">
          {label}
          {is_required ? <span className="text-input-required"> *</span> : null}
        </label>
        {is_inherited ? (
          <Badge tone="info">{t('ob.company.inherited')}</Badge>
        ) : can_restore ? (
          <span className="flex items-center gap-2">
            <Badge tone="accent">{t('ob.company.customized')}</Badge>
            <button type="button" onClick={onRestore} className="text-xs font-medium text-fg-link hover:underline">
              {t('ob.company.restore_default')}
            </button>
          </span>
        ) : null}
      </div>
      {children}
      {error ? <p className="text-xs font-medium text-danger-text">{error}</p> : null}
    </div>
  );
}
