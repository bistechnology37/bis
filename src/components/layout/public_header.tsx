'use client';

import Link from 'next/link';
import { Sun, Moon, Globe } from 'lucide-react';
import * as RadixPopover from '@radix-ui/react-popover';
import { AppLogo } from '@/components/ui/app_logo';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon_button';
import { useTranslation } from '@/localization/i18n';
import { use_theme_store } from '@/state/theme_store';
import { LANGUAGES } from '@/config/reference_data';
import type { LocaleCode } from '@/localization/dictionaries';
import { cn } from '@/lib/cn';

// Marketing / auth header used across the public + onboarding surfaces.
export function PublicHeader({ show_auth = true }: { show_auth?: boolean }) {
  const { t } = useTranslation();
  const theme = use_theme_store((s) => s.theme);
  const toggle_theme = use_theme_store((s) => s.toggle_theme);
  const language = use_theme_store((s) => s.language);
  const set_language = use_theme_store((s) => s.set_language);

  return (
    <header className="sticky top-0 z-[1100] border-b border-stroke bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 sm:px-6">
        <Link href="/packages" className="rounded-md focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]">
          <AppLogo />
        </Link>
        <nav className="ms-4 hidden items-center gap-1 text-sm md:flex">
          <Link href="/packages" className="rounded-md px-3 py-1.5 text-fg-secondary hover:text-fg">
            {t('nav.packages')}
          </Link>
          <Link href="/packages/compare" className="rounded-md px-3 py-1.5 text-fg-secondary hover:text-fg">
            {t('packages.compare')}
          </Link>
        </nav>

        <div className="ms-auto flex items-center gap-1">
          <IconButton
            label={t('shell.theme')}
            onClick={toggle_theme}
            icon={theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
          />
          <RadixPopover.Root>
            <RadixPopover.Trigger asChild>
              <IconButton label={t('shell.language')} icon={<Globe className="size-5" />} />
            </RadixPopover.Trigger>
            <RadixPopover.Portal>
              <RadixPopover.Content align="end" sideOffset={6} className="z-[1500] w-52 rounded-lg border border-stroke bg-surface-overlay p-1.5 shadow-e3">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => set_language(l.code as LocaleCode)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm hover:bg-surface-hover',
                      language === l.code ? 'text-fg' : 'text-fg-secondary',
                    )}
                  >
                    <span>{l.native_name}</span>
                    <span className="text-xs text-fg-tertiary">{l.is_fully_translated ? '' : 'partial'}</span>
                  </button>
                ))}
              </RadixPopover.Content>
            </RadixPopover.Portal>
          </RadixPopover.Root>

          {show_auth ? (
            <>
              <Button variant="ghost" size="sm" as_child className="hidden sm:inline-flex">
                <Link href="/login">{t('auth.sign_in')}</Link>
              </Button>
              <Button size="sm" as_child>
                <Link href="/packages">{t('packages.get_started')}</Link>
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
