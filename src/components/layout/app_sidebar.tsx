'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, LifeBuoy } from 'lucide-react';
import { NAV_GROUPS, PLATFORM_NAV, type NavGroup, type NavItem } from '@/config/navigation';
import { AppLogo } from '@/components/ui/app_logo';
import { useTranslation } from '@/localization/i18n';
import { usePermissions } from '@/permissions/use_permissions';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';

function is_active(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({ is_collapsed }: { is_collapsed: boolean }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { can_any, session } = usePermissions();

  const groups: NavGroup[] = [...NAV_GROUPS];
  if (session?.user.is_platform_admin) groups.push(PLATFORM_NAV);

  function render_item(item: NavItem, group_icon: NavGroup['icon']) {
    const active = is_active(pathname, item.href);
    const Icon = item.icon ?? group_icon;
    const link = (
      <Link
        href={item.is_future ? '#' : item.href}
        aria-disabled={item.is_future}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => item.is_future && e.preventDefault()}
        className={cn(
          'group relative flex h-[38px] items-center gap-3 rounded-lg text-sm transition-colors',
          is_collapsed ? 'justify-center px-0' : 'px-3',
          active
            ? 'bg-nav-active font-medium text-nav-text-active shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--text-on-brand)_10%,transparent)]'
            : 'text-nav-text hover:bg-nav-hover hover:text-nav-text-active',
          item.is_future && 'cursor-not-allowed opacity-45 hover:bg-transparent',
        )}
      >
        {/* Gold active indicator on the inline-start edge */}
        {active && !is_collapsed ? (
          <span
            className="absolute inset-y-2 start-0 w-1 rounded-full bg-nav-indicator"
            aria-hidden
          />
        ) : null}
        <Icon
          className={cn('size-[18px] shrink-0', active ? 'text-nav-icon-active' : 'text-nav-icon')}
          aria-hidden
        />
        {!is_collapsed ? <span className="truncate">{t(item.label_key)}</span> : null}
        {!is_collapsed && item.is_future ? (
          <Lock className="ms-auto size-3.5 text-nav-icon" aria-hidden />
        ) : null}
      </Link>
    );

    if (is_collapsed) {
      return (
        <Tooltip content={t(item.label_key)} side="right">
          {link}
        </Tooltip>
      );
    }
    if (item.is_future) {
      return (
        <Tooltip content={t('nav.not_in_phase')} side="right">
          {link}
        </Tooltip>
      );
    }
    return link;
  }

  return (
    <nav
      aria-label="Primary"
      className="flex h-full flex-col text-nav-text"
      style={{
        width: is_collapsed ? 'var(--shell-nav-width-collapsed)' : 'var(--shell-nav-width)',
        backgroundImage: 'var(--gradient-nav)',
      }}
    >
      {/* Brand header */}
      <div
        className={cn(
          'flex h-[var(--shell-topbar-height)] shrink-0 items-center border-b border-nav-border',
          is_collapsed ? 'justify-center px-0' : 'px-4',
        )}
      >
        <AppLogo variant="on-dark" is_compact={is_collapsed} />
      </div>

      {/* Nav groups */}
      <div className="scrollbar-thin flex-1 overflow-y-auto px-2.5 py-4">
        {groups.map((group) => {
          const items = group.items.filter(
            (item) => !item.permission_any || can_any(item.permission_any) || item.is_future,
          );
          if (items.length === 0) return null;

          return (
            <div key={group.label_key} className="mb-5 last:mb-0">
              {!is_collapsed ? (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-nav-icon/60">
                  {t(group.label_key)}
                </p>
              ) : (
                <div className="mx-2 mb-1.5 h-px bg-nav-border first:hidden" aria-hidden />
              )}
              <ul className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <li key={item.href}>{render_item(item, group.icon)}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-nav-border p-2.5">
        <Link
          href="#"
          className={cn(
            'flex h-[38px] items-center gap-3 rounded-lg text-sm text-nav-text transition-colors hover:bg-nav-hover hover:text-nav-text-active',
            is_collapsed ? 'justify-center px-0' : 'px-3',
          )}
        >
          <LifeBuoy className="size-[18px] shrink-0 text-nav-icon" aria-hidden />
          {!is_collapsed ? <span>{t('shell.help')}</span> : null}
        </Link>
      </div>
    </nav>
  );
}
