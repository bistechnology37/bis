'use client';

import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { useTranslation } from '@/localization/i18n';

// Consistent step scaffold: an optional eyebrow, heading, body, and a refined
// action bar. The bar sticks to the viewport bottom on mobile so it clears the
// on-screen keyboard; on desktop it reads as a framed footer.
export function OnboardingStepShell({
  title,
  description,
  eyebrow,
  children,
  back_href,
  on_back,
  on_next,
  next_label,
  next_disabled,
  is_next_loading,
  hide_next,
  aside,
  variant = 'card',
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  children: ReactNode;
  back_href?: string;
  on_back?: () => void;
  on_next?: () => void;
  next_label?: string;
  next_disabled?: boolean;
  is_next_loading?: boolean;
  hide_next?: boolean;
  aside?: ReactNode;
  // 'card' wraps the body in a white card (default); 'plain' is for steps that
  // render their own cards (localization, payment, review) to avoid nesting.
  variant?: 'card' | 'plain';
}) {
  const { t } = useTranslation();

  const body =
    variant === 'card' ? (
      <Card className="p-5 sm:p-6 lg:min-h-[420px]">{children}</Card>
    ) : (
      children
    );

  return (
    <div className="flex flex-col gap-6">
      <div>
        {eyebrow ? (
          <p className="font-heading text-2xs uppercase tracking-wider text-accent-text">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 text-2xl font-semibold text-fg">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-fg-secondary">{description}</p> : null}
      </div>

      <div className={cn(aside && 'grid gap-6 lg:grid-cols-[1fr_320px]')}>
        <div className="min-w-0">{body}</div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>

      {!hide_next || back_href || on_back ? (
        <div className="sticky bottom-0 z-[1050] -mx-4 mt-2 flex items-center justify-between gap-3 border-t border-stroke bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:bg-surface sm:px-4 sm:shadow-card">
          {back_href || on_back ? (
            <Button
              variant="ghost"
              onClick={on_back}
              as_child={Boolean(back_href)}
              start_icon={back_href ? undefined : <ArrowLeft className="size-4 rtl-flip" />}
            >
              {back_href ? (
                <a href={back_href}>
                  <ArrowLeft className="size-4 rtl-flip" />
                  {t('common.back')}
                </a>
              ) : (
                t('common.back')
              )}
            </Button>
          ) : (
            <span />
          )}
          {!hide_next ? (
            <Button
              size="lg"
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
