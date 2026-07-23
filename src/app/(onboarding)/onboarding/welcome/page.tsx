'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PartyPopper, Check, Building2, GitBranch, Boxes, UserPlus, ShieldCheck, CalendarClock, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/localization/i18n';
import { use_onboarding_store } from '@/state/onboarding_store';
import { use_session_store } from '@/state/session_store';
import { IDS } from '@/mock/seed';
import { generate_business_code } from '@/lib/ids';

const CHECKLIST = [
  { key: 'org', label: 'Organization created', icon: Building2, done: true },
  { key: 'company', label: 'First company created', icon: Building2, done: true },
  { key: 'branch', label: 'Add a branch', icon: GitBranch, href: '/enterprise/branches' },
  { key: 'dept', label: 'Create departments', icon: Boxes, href: '/enterprise/departments' },
  { key: 'invite', label: 'Invite your team', icon: UserPlus, href: '/invitations' },
  { key: 'roles', label: 'Assign roles', icon: ShieldCheck, href: '/roles' },
  { key: 'fiscal', label: 'Review fiscal settings', icon: CalendarClock, href: '/settings/localization' },
  { key: 'security', label: 'Review security settings', icon: Lock, href: '/settings/security' },
];

export default function WelcomeStep() {
  const { t } = useTranslation();
  const router = useRouter();
  const draft = use_onboarding_store((s) => s.draft);
  const reset = use_onboarding_store((s) => s.reset);
  const sign_in_as = use_session_store((s) => s.sign_in_as);

  // Business-readable codes generated at provisioning (stable within a session).
  const codes = useMemo(
    () => ({ org: generate_business_code('ORG'), company: generate_business_code('CMP', 1) }),
    [],
  );

  const admin_name = draft?.account?.first_name ?? 'there';
  const org_name = draft?.organization?.name ?? 'your organization';
  const company_name = draft?.company?.display_name ?? draft?.company?.legal_name ?? 'your company';

  function enter_app(target: string) {
    // The onboarding draft is consumed; sign in as the seeded owner so the app
    // opens with a fully-populated demonstration tenant.
    reset();
    sign_in_as(IDS.person.ahmed);
    router.push(target);
  }

  return (
    <div className="mx-auto max-w-2xl py-4">
      <div className="text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent-subtle text-accent-text">
          <PartyPopper className="size-8" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-semibold text-fg sm:text-3xl">
          {t('ob.welcome.title', { name: admin_name })}
        </h1>
        <p className="mt-2 text-sm text-fg-secondary">{t('ob.welcome.subtitle')}</p>
      </div>

      <Card className="mt-8">
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Info label="Organization" value={org_name} code={codes.org} />
          <Info label="First company" value={company_name} code={codes.company} />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">Subscription</span>
            <span><Badge tone="success" with_dot>Active</Badge></span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">Your roles</span>
            <span className="text-sm text-fg">Organization Owner · Company Manager</span>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8">
        <h2 className="text-md font-semibold text-fg">{t('ob.welcome.checklist')}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {CHECKLIST.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => (item.href ? enter_app(item.href) : undefined)}
                className="flex w-full items-center gap-3 rounded-lg border border-stroke bg-surface p-3 text-start hover:bg-surface-hover"
              >
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-md ${item.done ? 'bg-success-subtle text-success-icon' : 'bg-brand-subtle text-brand-text'}`}>
                  {item.done ? <Check className="size-4" aria-hidden /> : <item.icon className="size-4" aria-hidden />}
                </span>
                <span className="text-sm text-fg">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button is_full_width onClick={() => enter_app('/dashboard')}>
          {t('ob.welcome.go_dashboard')}
        </Button>
        <Button variant="secondary" is_full_width onClick={() => enter_app('/enterprise/branches')}>
          {t('ob.welcome.guided_setup')}
        </Button>
      </div>
    </div>
  );
}

function Info({ label, value, code }: { label: string; value: string; code: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium uppercase tracking-wide text-fg-tertiary">{label}</span>
      <span className="text-sm font-medium text-fg">{value}</span>
      <span dir="ltr" className="font-mono text-xs text-fg-tertiary">{code}</span>
    </div>
  );
}
