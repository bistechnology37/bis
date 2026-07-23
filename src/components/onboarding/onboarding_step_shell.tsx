'use client';

import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/localization/i18n';

// Consistent step scaffold: heading, body, and a sticky action bar. The bar
// sticks to the viewport bottom on mobile so it clears the on-screen keyboard.
export function OnboardingStepShell({
  title,
  description,
  children,
  back_href,
  on_back,
  on_next,
  next_label,
  next_disabled,
  is_next_loading,
  hide_next,
  aside,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  back_href?: string;
  on_back?: () => void;
  on_next?: () => void;
  next_label?: string;
  next_disabled?: boolean;
  is_next_loading?: boolean;
  hide_next?: boolean;
  aside?: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-fg-secondary">{description}</p> : null}
      </div>

      <div className={aside ? 'grid gap-6 lg:grid-cols-[1fr_320px]' : ''}>
        <div className="min-w-0">{children}</div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>

      {!hide_next || back_href || on_back ? (
        <div className="sticky bottom-0 -mx-4 mt-2 flex items-center justify-between gap-3 border-t border-stroke bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-4">
          {back_href || on_back ? (
            <Button variant="ghost" onClick={on_back} as_child={Boolean(back_href)} start_icon={<ArrowLeft className="size-4 rtl-flip" />}>
              {back_href ? <a href={back_href}>{t('common.back')}</a> : t('common.back')}
            </Button>
          ) : (
            <span />
          )}
          {!hide_next ? (
            <Button
              onClick={on_next}
              disabled={next_disabled}
              is_loading={is_next_loading}
              end_icon={<ArrowRight className="size-4 rtl-flip" />}
            >
              {next_label ?? t('common.save_continue')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
