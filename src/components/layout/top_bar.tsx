'use client';

import { Menu, PanelLeftClose, PanelLeft, Search, Bell, Sun, Moon, Globe, HelpCircle, LogOut, User } from 'lucide-react';
import * as RadixPopover from '@radix-ui/react-popover';
import { ContextSwitcher } from './context_switcher';
import { IconButton } from '@/components/ui/icon_button';
import { Avatar } from '@/components/ui/avatar';
import { DropdownMenu } from '@/components/ui/dropdown_menu';
import { useTranslation } from '@/localization/i18n';
import { use_theme_store } from '@/state/theme_store';
import { use_session_store } from '@/state/session_store';
import { LANGUAGES } from '@/config/reference_data';
import type { LocaleCode } from '@/localization/dictionaries';
import { cn } from '@/lib/cn';

export function TopBar({
  is_collapsed,
  onToggleCollapse,
  onOpenMobileNav,
}: {
  is_collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobileNav: () => void;
}) {
  const { t } = useTranslation();
  const theme = use_theme_store((s) => s.theme);
  const toggle_theme = use_theme_store((s) => s.toggle_theme);
  const language = use_theme_store((s) => s.language);
  const set_language = use_theme_store((s) => s.set_language);
  const session = use_session_store((s) => s.session);
  const sign_out = use_session_store((s) => s.sign_out);

  return (
    <header className="flex h-[var(--shell-topbar-height)] shrink-0 items-center gap-2 border-b border-stroke bg-surface px-3 sm:px-4">
      {/* Mobile: open drawer. Desktop: collapse rail. */}
      <div className="lg:hidden">
        <IconButton label="Open navigation" icon={<Menu className="size-5" />} onClick={onOpenMobileNav} />
      </div>
      <div className="hidden lg:block">
        <IconButton
          label={is_collapsed ? t('shell.expand_nav') : t('shell.collapse_nav')}
          icon={is_collapsed ? <PanelLeft className="size-5 rtl-flip" /> : <PanelLeftClose className="size-5 rtl-flip" />}
          onClick={onToggleCollapse}
        />
      </div>

      <ContextSwitcher />

      {/* Global search — hidden on the smallest screens. */}
      <div className="relative mx-auto hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-fg-tertiary" aria-hidden />
        <input
          type="search"
          aria-label={t('shell.global_search')}
          placeholder={t('shell.global_search')}
          className="h-[var(--control-height-md)] w-full rounded-md border border-input-border bg-input ps-9 pe-3 text-sm text-input-text placeholder:text-input-placeholder focus-visible:border-input-border-focus focus-visible:outline-none"
        />
      </div>

      <div className="ms-auto flex items-center gap-0.5 md:ms-0">
        <IconButton label={t('shell.theme')} onClick={toggle_theme} icon={theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />} />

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
                  <span className="text-xs text-fg-tertiary">{l.is_fully_translated ? l.name : `${l.name} · partial`}</span>
                </button>
              ))}
            </RadixPopover.Content>
          </RadixPopover.Portal>
        </RadixPopover.Root>

        <RadixPopover.Root>
          <RadixPopover.Trigger asChild>
            <IconButton label={t('shell.notifications')} icon={<span className="relative"><Bell className="size-5" /><span className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-danger" /></span>} />
          </RadixPopover.Trigger>
          <RadixPopover.Portal>
            <RadixPopover.Content align="end" sideOffset={6} className="z-[1500] w-80 rounded-lg border border-stroke bg-surface-overlay p-2 shadow-e3">
              <p className="px-2 py-1.5 text-sm font-semibold text-fg">{t('shell.notifications')}</p>
              <p className="px-2 py-6 text-center text-sm text-fg-tertiary">You’re all caught up.</p>
            </RadixPopover.Content>
          </RadixPopover.Portal>
        </RadixPopover.Root>

        <div className="hidden sm:block">
          <IconButton label={t('shell.help')} icon={<HelpCircle className="size-5" />} />
        </div>

        {session ? (
          <DropdownMenu
            align="end"
            label={t('shell.profile')}
            trigger={
              <button type="button" className="ms-1 rounded-full focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]" aria-label={t('shell.profile')}>
                <Avatar name={session.user.display_name} src={session.user.avatar_url} size="md" />
              </button>
            }
            items={[
              { key: 'name', label: <div className="flex flex-col"><span className="font-medium text-fg">{session.user.display_name}</span><span className="text-xs text-fg-tertiary">{session.primary_role_name}</span></div>, disabled: true },
              { key: 'profile', label: t('shell.profile'), icon: <User className="size-4" />, href: `/people/${session.user.person_id}`, separator_before: true },
              { key: 'signout', label: t('shell.sign_out'), icon: <LogOut className="size-4" />, tone: 'danger', onSelect: sign_out, separator_before: true },
            ]}
          />
        ) : null}
      </div>
    </header>
  );
}
