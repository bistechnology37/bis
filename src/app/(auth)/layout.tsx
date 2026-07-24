'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Globe2, Layers } from 'lucide-react';
import { AppLogo } from '@/components/ui/app_logo';

// Auth chrome. Login owns a full-bleed branded scene of its own; the remaining
// auth pages (signup, password recovery) use the split brand-hero layout.
export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside
        className="relative hidden w-[42%] max-w-[560px] flex-col justify-between p-10 text-on-brand lg:flex"
        style={{ backgroundImage: 'var(--gradient-brand-accent)' }}
      >
        <Link href="/packages" className="w-fit">
          <AppLogo variant="on-dark" />
        </Link>
        <div className="max-w-sm">
          <h2 className="text-2xl font-semibold leading-snug">
            One platform for your entire enterprise structure.
          </h2>
          <ul className="mt-8 flex flex-col gap-5 text-sm text-on-brand/90">
            <li className="flex items-start gap-3">
              <Layers className="mt-0.5 size-5 shrink-0" aria-hidden />
              Organizations, companies, branches and departments — modelled properly.
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
              People, memberships, roles and permissions kept cleanly separate.
            </li>
            <li className="flex items-start gap-3">
              <Globe2 className="mt-0.5 size-5 shrink-0" aria-hidden />
              Localized per company — currency, timezone, fiscal calendar and RTL.
            </li>
          </ul>
        </div>
        <p className="text-xs text-on-brand/70">
          Frontend demonstration with mock data. No real accounts or payments are created.
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <AppLogo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
