'use client';

import { useEffect, type ReactNode } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { I18nProvider } from '@/localization/i18n';
import { use_theme_store } from '@/state/theme_store';
import { use_session_store } from '@/state/session_store';
import { use_demo_store } from '@/state/demo_store';
import { ToastHost } from '@/components/feedback/toast_host';
import { DemoPanel } from '@/components/demo/demo_panel';
import { IS_DEMO_PANEL_ENABLED } from '@/config/env';

// Root client boundary: hydrates preference stores from the DOM, restores the
// mock session, and provides i18n + tooltip + toast infrastructure.
export function AppProviders({ children }: { children: ReactNode }) {
  const hydrate_from_dom = use_theme_store((s) => s.hydrate_from_dom);
  const language = use_theme_store((s) => s.language);
  const direction = use_theme_store((s) => s.direction);
  const restore = use_session_store((s) => s.restore);
  const sync_demo = use_demo_store((s) => s.sync);

  useEffect(() => {
    hydrate_from_dom();
    restore();
    sync_demo();
  }, [hydrate_from_dom, restore, sync_demo]);

  return (
    <I18nProvider locale={language} direction={direction}>
      <Tooltip.Provider delayDuration={200} skipDelayDuration={300}>
        {children}
        <ToastHost />
        {IS_DEMO_PANEL_ENABLED ? <DemoPanel /> : null}
      </Tooltip.Provider>
    </I18nProvider>
  );
}
