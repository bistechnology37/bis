'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2, GitBranch, Boxes, Users, CreditCard, ShieldAlert, CalendarClock,
  Plus, UserPlus, ArrowUpRight, Check,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { MetricCard } from '@/components/data/metric_card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import type { AuditEvent, Subscription } from '@/types';

interface DashData {
  companies: number;
  branches: number;
  departments: number;
  users: number;
  licenses: { total: number; assigned: number; available: number };
  pending_invites: number;
  subscription: Subscription;
  renewal_package_price: number;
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
      subscription_service.current_package(),
      audit_service.recent(6),
    ]).then(([companies, branches, departments, users, licenses, pending_invites, subscription, pkg, activity]) => {
      if (cancelled) return;
      set_data({
        companies, branches, departments, users, licenses, pending_invites, subscription,
        renewal_package_price: pkg ? subscription.amount : 0,
        activity,
      });
      set_loading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [context?.company_id, context?.branch_id, context?.department_id]);

  const setup_total = 8;
  const setup_done = 3; // org + first company + subscription established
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
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label={t('dash.companies')} value={data.companies} icon={<Building2 className="size-5" />} hint="Active" />
            <MetricCard label={t('dash.branches')} value={data.branches} icon={<GitBranch className="size-5" />} hint="Across all companies" />
            <MetricCard label={t('dash.departments')} value={data.departments} icon={<Boxes className="size-5" />} hint="Active" />
            <MetricCard label={t('dash.active_users')} value={data.users} icon={<Users className="size-5" />} hint={`${data.pending_invites} pending invites`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Setup completion + licenses */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              <Card>
                <CardHeader><CardTitle>{t('dash.setup_completion')}</CardTitle></CardHeader>
                <CardContent>
                  <ProgressBar value={setup_pct} show_value tone="accent" />
                  <p className="mt-2 text-sm text-fg-secondary">{setup_done} of {setup_total} steps complete</p>
                  <Button variant="link" as_child className="mt-2">
                    <Link href="/enterprise/branches">Continue setup <ArrowUpRight className="size-3.5" /></Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>{t('dash.licenses')}</CardTitle></CardHeader>
                <CardContent>
                  <ProgressBar value={(data.licenses.assigned / data.licenses.total) * 100} tone="brand" />
                  <p className="mt-2 text-sm text-fg-secondary">
                    <span className="font-medium text-fg tabular-nums">{data.licenses.assigned}</span> of{' '}
                    <span className="font-medium text-fg tabular-nums">{data.licenses.total}</span> assigned
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>{t('dash.subscription')}</CardTitle></CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-fg-secondary">Status</span>
                    <Badge tone="success" with_dot className="capitalize">{data.subscription.subscription_status}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-fg-secondary"><CalendarClock className="size-4" /> {t('dash.renewal')}</span>
                    <span className="text-fg">{format_date(data.subscription.renews_at, context)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-fg-secondary">Amount</span>
                    <span className="font-medium text-fg tabular-nums">{format_currency(data.subscription.amount, { currency: data.subscription.currency, decimal_precision: 0 })}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent activity + quick actions */}
            <div className="flex flex-col gap-6 lg:col-span-2">
              <Card>
                <CardHeader><CardTitle>{t('dash.recent_activity')}</CardTitle></CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-3">
                    {data.activity.map((event) => (
                      <li key={event.id} className="flex items-start gap-3">
                        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${AUDIT_DOT[event.action] ?? 'bg-fg-tertiary'}`} aria-hidden />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-fg">{event.summary}</p>
                          <p className="text-xs text-fg-tertiary">
                            {event.actor_name} · {format_relative(event.occurred_at)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button variant="link" as_child className="mt-3">
                    <Link href="/audit">{t('common.view_all')}</Link>
                  </Button>
                </CardContent>
              </Card>

              <div className="grid gap-6 sm:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>{t('dash.quick_actions')}</CardTitle></CardHeader>
                  <CardContent className="grid grid-cols-2 gap-2">
                    <QuickAction href="/enterprise/companies" icon={<Building2 className="size-4" />} label="Add company" />
                    <QuickAction href="/enterprise/branches" icon={<GitBranch className="size-4" />} label="Add branch" />
                    <QuickAction href="/enterprise/departments" icon={<Boxes className="size-4" />} label="Add department" />
                    <QuickAction href="/invitations" icon={<UserPlus className="size-4" />} label="Invite member" />
                    <QuickAction href="/roles" icon={<ShieldAlert className="size-4" />} label="Assign role" />
                    <QuickAction href="/subscription" icon={<CreditCard className="size-4" />} label="Subscription" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>{t('dash.security_recs')}</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="flex flex-col gap-2.5 text-sm">
                      <li className="flex items-start gap-2 text-fg-secondary">
                        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning-icon" aria-hidden />
                        Enable multi-factor authentication for owner accounts.
                      </li>
                      <li className="flex items-start gap-2 text-fg-secondary">
                        <Check className="mt-0.5 size-4 shrink-0 text-success-icon" aria-hidden />
                        Audit logging is active across the organization.
                      </li>
                    </ul>
                    <Button variant="link" as_child className="mt-3">
                      <Link href="/settings/security">{t('nav.security')}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-md border border-stroke bg-surface px-3 py-2.5 text-sm text-fg hover:bg-surface-hover"
    >
      <span className="text-brand-text">{icon}</span>
      {label}
    </Link>
  );
}
