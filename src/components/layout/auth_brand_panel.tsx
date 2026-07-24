import Link from 'next/link';
import { Building2, Users, ShieldCheck } from 'lucide-react';
import { AppLogo } from '@/components/ui/app_logo';

// Shared professional brand panel for the auth split layout (login, signup,
// password recovery, email verification). Restrained solid brand green — no
// decorative scene — with product positioning and enterprise trust signals.
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand p-10 text-on-brand lg:flex xl:p-12">
      <Link
        href="/packages"
        className="w-fit rounded-md focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <AppLogo variant="on-dark" />
      </Link>

      <div className="max-w-md">
        <h2 className="text-3xl font-semibold leading-tight tracking-tight">
          The operating system for multi-company enterprises.
        </h2>
        <ul className="mt-8 flex flex-col gap-4 text-sm text-on-brand/85">
          <li className="flex items-start gap-3">
            <Building2 className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
            Organizations, companies, branches and departments in one governed structure.
          </li>
          <li className="flex items-start gap-3">
            <Users className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
            People, memberships, roles and permissions — cleanly separated and auditable.
          </li>
          <li className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-on-brand/60" aria-hidden />
            Localised per company: currency, timezone, fiscal calendar and RTL.
          </li>
        </ul>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-on-brand/15 pt-6 text-xs font-medium uppercase tracking-wider text-on-brand/55">
          <span>ISO 27001</span>
          <span>SOC 2</span>
          <span>GDPR</span>
          <span>PDPL</span>
        </div>
        <p className="mt-4 text-xs text-on-brand/50">
          Frontend demonstration with mock data. No real accounts or payments are created.
        </p>
      </div>
    </aside>
  );
}
