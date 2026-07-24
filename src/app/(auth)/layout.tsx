import type { ReactNode } from 'react';
import { AppLogo } from '@/components/ui/app_logo';
import { AuthBrandPanel } from '@/components/layout/auth_brand_panel';

// Unified professional auth shell: a fixed brand panel beside a focused content
// column. The viewport height is locked (h-dvh) and ONLY the form column
// scrolls, so the brand panel stays static on long forms (e.g. signup).
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-dvh overflow-hidden bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <AuthBrandPanel />
      <main className="scrollbar-thin overflow-y-auto">
        <div className="flex min-h-full items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">
            <div className="mb-8 lg:hidden">
              <AppLogo />
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
