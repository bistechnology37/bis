'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import { NAV_GROUPS, PLATFORM_NAV, type NavGroup } from '@/config/navigation';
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

  return (
    <nav
      aria-label="Primary"
      className="flex h-full flex-col bg-nav text-nav-text"
      style={{ width: is_collapsed ? 'var(--shell-nav-width-collapsed)' : 'var(--shell-nav-width)' }}
    >
      <div className="flex h-[var(--shell-topbar-height)] shrink-0 items-center border-b border-nav-border px-3">
        <AppLogo variant="on-dark" is_compact={is_collapsed} />
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto py-3">
        {groups.map((group) => {
          const items = group.items.filter(
            (item) => !item.permission_any || can_any(item.permission_any) || item.is_future,
          );
          if (items.length === 0) return null;

          return (
            <div key={group.label_key} className="mb-4 px-2">
              {!is_collapsed ? (
                <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-nav-icon/70">
                  {t(group.label_key)}
                </p>
              ) : null}
              <ul className="flex flex-col gap-0.5">
                {items.map((item) => {
                  const active = is_active(pathname, item.href);
                  const content = (
                    <Link
                      href={item.is_future ? '#' : item.href}
                      aria-disabled={item.is_future}
                      aria-current={active ? 'page' : undefined}
                      onClick={(e) => item.is_future && e.preventDefault()}
                      className={cn(
                        'font-heading group relative flex h-[var(--shell-nav-item-height)] items-center gap-2.5 rounded-lg px-2.5 text-sm tracking-normal transition-colors',
                        active
                          ? 'bg-nav-active text-nav-text-active'
                          : 'text-nav-text hover:bg-nav-hover hover:text-nav-text-active',
                        item.is_future && 'cursor-not-allowed opacity-50 hover:bg-transparent',
                        is_collapsed && 'justify-center px-0',
                      )}
                    >
                      {active ? (
                        <span className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-nav-indicator" aria-hidden />
                      ) : null}
                      <group.icon className={cn('size-[18px] shrink-0', active ? 'text-nav-icon-active' : 'text-nav-icon')} aria-hidden />
                      {!is_collapsed ? <span className="truncate">{t(item.label_key)}</span> : null}
                      {!is_collapsed && item.is_future ? (
                        <Lock className="ms-auto size-3.5 text-nav-icon" aria-hidden />
                      ) : null}
                    </Link>
                  );

                  return (
                    <li key={item.href}>
                      {is_collapsed ? (
                        <Tooltip content={t(item.label_key)} side="right">
                          {content}
                        </Tooltip>
                      ) : item.is_future ? (
                        <Tooltip content={t('nav.not_in_phase')} side="right">
                          {content}
                        </Tooltip>
                      ) : (
                        content
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
