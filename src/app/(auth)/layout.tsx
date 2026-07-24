import type { ReactNode } from 'react';
import { AppLogo } from '@/components/ui/app_logo';
import { AuthBrandPanel } from '@/components/layout/auth_brand_panel';

// Unified professional auth shell: a restrained brand panel beside a focused
// content column. Every auth page (login, signup, password recovery, email
// verification) renders inside this consistent split.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <AuthBrandPanel />
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <AppLogo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
