'use client';

import { useEffect, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { AppSidebar } from './app_sidebar';
import { TopBar } from './top_bar';
import { use_demo_store } from '@/state/demo_store';
import { OfflineBanner } from '@/components/feedback/states';
import { useTranslation } from '@/localization/i18n';

// The application shell: fixed sidebar (desktop) + drawer (mobile), sticky top
// bar, and the scrolling content region.
export function ErpShell({ children }: { children: ReactNode }) {
  const [is_collapsed, set_collapsed] = useState(false);
  const [is_mobile_open, set_mobile_open] = useState(false);
  const pathname = usePathname();
  const { t } = useTranslation();
  const controls = use_demo_store((s) => s.controls);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    set_mobile_open(false);
  }, [pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden shrink-0 border-e border-nav-border lg:block">
        <AppSidebar is_collapsed={is_collapsed} />
      </aside>

      {/* Mobile drawer */}
      <Dialog.Root open={is_mobile_open} onOpenChange={set_mobile_open}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[1300] bg-[var(--overlay-backdrop)]/60 lg:hidden" />
          <Dialog.Content className="fixed inset-y-0 start-0 z-[1400] lg:hidden">
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <div className="relative h-full">
              <AppSidebar is_collapsed={false} />
              <Dialog.Close className="absolute end-2 top-3 rounded-sm p-1 text-nav-icon hover:text-nav-text-active" aria-label="Close navigation">
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          is_collapsed={is_collapsed}
          onToggleCollapse={() => set_collapsed((c) => !c)}
          onOpenMobileNav={() => set_mobile_open(true)}
        />
        {controls.is_offline ? <OfflineBanner message={t('save.offline')} /> : null}
        <main className="scrollbar-thin flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
