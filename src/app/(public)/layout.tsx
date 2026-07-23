import type { ReactNode } from 'react';
import { PublicHeader } from '@/components/layout/public_header';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-stroke bg-surface">
        <div className="mx-auto max-w-[1200px] px-4 py-6 text-xs text-fg-tertiary sm:px-6">
          BIS ERP — frontend demonstration with mock data. Pricing and package names shown are
          illustrative and not client-approved.
        </div>
      </footer>
    </div>
  );
}
