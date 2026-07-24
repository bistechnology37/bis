'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  Building2, GitBranch, Boxes, Users, CreditCard, ShieldAlert, ShieldCheck, CalendarClock,
  Plus, UserPlus, ArrowRight, Check, Rocket, Receipt,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { MetricCard } from '@/components/data/metric_card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/feedback/progress_bar';
import { Skeleton } from '@/components/feedback/skeleton';
import { PermissionGate } from '@/components/access/guards';
import { useTranslation } from '@/localization/i18n';
import { use_session_store } from '@/state/session_store';
import {
  company_service, branch_service, department_service, subscription_service,
  membership_service, people_service, audit_service,
} from '@/services';
import { format_currency, format_date, format_relative } from '@/localization/formatters';
import { cn } from '@/lib/cn';
import type { AuditEvent, Subscription } from '@/types';

interface DashData {
  companies: number;
  branches: number;
  departments: number;
  users: number;
  licenses: { total: number; assigned: number; available: number };
  pending_invites: number;
  subscription: Subscription;
  activity: AuditEvent[];
}

const AUDIT_DOT: Record<string, string> = {
  create: 'bg-[var(--audit-created)]',
  update: 'bg-[var(--audit-updated)]',
  archive: 'bg-[var(--audit-deleted)]',
  assign_role: 'bg-[var(--audit-updated)]',
  invite: 'bg-[var(--audit-updated)]',
  login: 'bg-[var(--audit-viewed)]',
};

export default function DashboardPage() {
  const { t } = useTranslation();
  const session = use_session_store((s) => s.session);
  const context = session?.active_context;
  const [data, set_data] = useState<DashData | null>(null);
  const [is_loading, set_loading] = useState(true);

  // Reload metrics whenever the active context changes (scoped demo).
  useEffect(() => {
    let cancelled = false;
    set_loading(true);
    Promise.all([
      company_service.count_active(),
      branch_service.count_active(),
      department_service.count_active(),
      people_service.count_active(),
      subscription_service.license_summary(),
      membership_service.pending_invitation_count(),
      subscription_service.current(),
      audit_service.recent(6),
    ]).then(([companies, branches, departments, users, licenses, pending_invites, subscription, activity]) => {
      if (cancelled) return;
      set_data({ companies, branches, departments, users, licenses, pending_invites, subscription, activity });
      set_loading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [context?.company_id, context?.branch_id, context?.department_id]);

  const setup_total = 8;
  const setup_done = 3;
  const setup_pct = Math.round((setup_done / setup_total) * 100);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dash.title')}
        description={context ? `${context.organization_name}${context.company_name ? ` · ${context.company_name}` : ''}` : undefined}
        actions={
          <PermissionGate any_of={['enterprise.companies.create']}>
            <Button as_child start_icon={<Plus className="size-4" />}>
              <Link href="/enterprise/companies">{t('nav.companies')}</Link>
            </Button>
          </PermissionGate>
        }
      />

      {is_loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label={t('dash.companies')} value={data.companies} icon={<Building2 className="size-5" />} hint="Active" />
            <MetricCard label={t('dash.branches')} value={data.branches} icon={<GitBranch className="size-5" />} hint="Across all companies" />
            <MetricCard label={t('dash.departments')} value={data.departments} icon={<Boxes className="size-5" />} hint="Active" />
            <MetricCard label={t('dash.active_users')} value={data.users} icon={<Users className="size-5" />} hint={`${data.pending_invites} pending invites`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main column */}
            <div className="flex flex-col gap-6 lg:col-span-2">
              {/* Setup completion — the prominent onboarding nudge */}
              <Card className="overflow-hidden border-brand-border bg-brand-subtle">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand">
                    <Rocket className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold tracking-tight text-fg">{t('dash.setup_completion')}</h3>
                      <span className="text-sm font-semibold tabular-nums text-brand-text">{setup_pct}%</span>
                    </div>
                    <ProgressBar value={setup_pct} tone="brand" className="mt-2" />
                    <p className="mt-2 text-sm text-fg-secondary">
                      {setup_done} of {setup_total} steps complete — add branches, departments and invite your team.
                    </p>
                  </div>
                  <Button as_child className="shrink-0" end_icon={<ArrowRight className="rtl-flip size-4" />}>
                    <Link href="/enterprise/branches">Continue setup</Link>
                  </Button>
                </div>
              </Card>

              {/* Recent activity */}
              <SectionCard
                title={t('dash.recent_activity')}
                action={
                  <Button variant="link" size="sm" as_child>
                    <Link href="/audit">{t('common.view_all')}</Link>
                  </Button>
                }
              >
                <ul className="flex flex-col">
                  {data.activity.map((event, i) => (
                    <li
                      key={event.id}
                      className={cn(
                        'flex items-start gap-3 py-3',
                        i > 0 && 'border-t border-stroke-subtle',
                      )}
                    >
                      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${AUDIT_DOT[event.action] ?? 'bg-fg-tertiary'}`} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-fg">{event.summary}</p>
                        <p className="text-xs text-fg-tertiary">{event.actor_name} · {format_relative(event.occurred_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              {/* Quick actions */}
              <SectionCard title={t('dash.quick_actions')}>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <QuickAction href="/enterprise/companies" icon={<Building2 className="size-4" />} label="Add company" />
                  <QuickAction href="/enterprise/branches" icon={<GitBranch className="size-4" />} label="Add branch" />
                  <QuickAction href="/enterprise/departments" icon={<Boxes className="size-4" />} label="Add department" />
                  <QuickAction href="/invitations" icon={<UserPlus className="size-4" />} label="Invite member" />
                  <QuickAction href="/roles" icon={<ShieldCheck className="size-4" />} label="Assign role" />
                  <QuickAction href="/subscription" icon={<CreditCard className="size-4" />} label="Subscription" />
                </div>
              </SectionCard>
            </div>

            {/* Side column */}
            <div className="flex flex-col gap-6">
              {/* License usage */}
              <SectionCard title={t('dash.licenses')}>
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-semibold tabular-nums text-fg">{data.licenses.assigned}</span>
                  <span className="text-sm text-fg-tertiary">of {data.licenses.total} assigned</span>
                </div>
                <ProgressBar value={(data.licenses.assigned / data.licenses.total) * 100} tone="brand" className="mt-3" />
                <p className="mt-2 text-xs text-fg-tertiary">{data.licenses.available} available to assign</p>
              </SectionCard>

              {/* Subscription */}
              <SectionCard
                title={t('dash.subscription')}
                action={<Badge tone="success" with_dot className="capitalize">{data.subscription.subscription_status}</Badge>}
              >
                <DetailRow icon={<CalendarClock className="size-4" />} label={t('dash.renewal')} value={format_date(data.subscription.renews_at, context)} />
                <DetailRow icon={<Receipt className="size-4" />} label="Amount" value={format_currency(data.subscription.amount, { currency: data.subscription.currency, decimal_precision: 0 })} last />
                <Button variant="secondary" size="sm" is_full_width as_child className="mt-3">
                  <Link href="/subscription">Manage subscription</Link>
                </Button>
              </SectionCard>

              {/* Security */}
              <SectionCard
                title={t('dash.security_recs')}
                action={
                  <Button variant="link" size="sm" as_child>
                    <Link href="/settings/security">{t('nav.security')}</Link>
                  </Button>
                }
              >
                <ul className="flex flex-col gap-3 text-sm">
                  <li className="flex items-start gap-2.5 text-fg-secondary">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning-icon" aria-hidden />
                    Enable multi-factor authentication for owner accounts.
                  </li>
                  <li className="flex items-start gap-2.5 text-fg-secondary">
                    <Check className="mt-0.5 size-4 shrink-0 text-success-icon" aria-hidden />
                    Audit logging is active across the organization.
                  </li>
                </ul>
              </SectionCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Consistent card with a titled header (title left, optional action right).
function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-3 border-b border-stroke-subtle px-5 py-3">
        <h3 className="text-base font-semibold tracking-tight text-fg">{title}</h3>
        {action}
      </div>
      <div className="px-5 py-4">{children}</div>
    </Card>
  );
}

function DetailRow({
  icon,
  label,
  value,
  last,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div className={cn('flex items-center justify-between py-2.5 text-sm', !last && 'border-b border-stroke-subtle')}>
      <span className="flex items-center gap-2 text-fg-secondary">
        <span className="text-fg-tertiary">{icon}</span>
        {label}
      </span>
      <span className="font-medium tabular-nums text-fg">{value}</span>
    </div>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-lg border border-stroke bg-surface px-3 py-3 text-sm font-medium text-fg transition-colors hover:border-brand-border hover:bg-brand-subtle"
    >
      <span className="text-brand-text">{icon}</span>
      {label}
    </Link>
  );
}
