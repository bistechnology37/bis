'use client';

import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  CreditCard,
  HardDrive,
  Minus,
  Users,
} from 'lucide-react';
import type { Package, Quota, RegionalSettings, Subscription } from '@/types';
import { organization_service, subscription_service } from '@/services';
import { format_currency, format_date } from '@/localization/formatters';
import { use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { MetricCard } from '@/components/data/metric_card';
import { ProgressBar } from '@/components/feedback/progress_bar';
import { QuotaProgress } from '@/components/subscription/quota_progress';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/feedback/spinner';
import { ErrorState } from '@/components/feedback/states';
import { toast } from '@/state/toast_store';

interface OverviewData {
  subscription: Subscription;
  pkg: Package | null;
  summary: { total: number; assigned: number; available: number };
  quotas: Quota[];
  regional: RegionalSettings;
}

export default function SubscriptionOverviewPage() {
  const { can } = use_permissions();
  const [data, set_data] = useState<OverviewData | null>(null);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      subscription_service.current(),
      subscription_service.current_package(),
      subscription_service.license_summary(),
      subscription_service.quotas(),
      organization_service.current(),
    ])
      .then(([subscription, pkg, summary, quotas, organization]) => {
        if (!active) return;
        set_data({ subscription, pkg, summary, quotas, regional: organization.regional });
        set_loading(false);
      })
      .catch(() => {
        if (!active) return;
        set_error(true);
        set_loading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const can_configure = can('subscription.subscription.configure');

  return (
    <RequirePermission any_of={['subscription.subscription.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Subscription"
          description="Your current package, entitlements and usage across the organization."
          actions={
            can_configure ? (
              <Button
                variant="outline"
                onClick={() =>
                  toast.info(
                    'Upgrade / downgrade',
                    'Changing packages is not available in this phase.',
                  )
                }
              >
                Upgrade / downgrade
              </Button>
            ) : undefined
          }
        />

        {is_loading ? (
          <div className="flex justify-center py-16">
            <Spinner label="Loading subscription" />
          </div>
        ) : is_error || !data ? (
          <ErrorState
            title="Could not load subscription"
            description="Something went wrong while loading your subscription details. Please try again."
          />
        ) : (
          <SubscriptionOverview data={data} />
        )}
      </div>
    </RequirePermission>
  );
}

function SubscriptionOverview({ data }: { data: OverviewData }) {
  const { subscription, pkg, summary, quotas, regional } = data;
  const license_percent = summary.total > 0 ? (summary.assigned / summary.total) * 100 : 0;
  const storage = quotas.find((q) => q.key === 'storage');
  const companies = quotas.find((q) => q.key === 'companies');

  return (
    <div className="flex flex-col gap-6">
      {/* Headline metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Assigned licenses"
          value={`${summary.assigned} / ${summary.total}`}
          icon={<Users className="size-5" aria-hidden />}
          hint={`${summary.available} available`}
        />
        <MetricCard
          label="Companies"
          value={companies ? `${companies.used} / ${companies.limit}` : '—'}
          icon={<CreditCard className="size-5" aria-hidden />}
          hint="Included in package"
        />
        <MetricCard
          label="Storage"
          value={storage ? `${storage.used} / ${storage.limit} GB` : '—'}
          icon={<HardDrive className="size-5" aria-hidden />}
        />
        <MetricCard
          label="Renews on"
          value={format_date(subscription.renews_at, regional)}
          icon={<CalendarClock className="size-5" aria-hidden />}
          hint={`${subscription.billing_cycle} · ${format_currency(subscription.amount, regional, subscription.currency)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Package + modules */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>{pkg?.name ?? 'Current package'}</CardTitle>
                {pkg?.description ? (
                  <CardDescription className="mt-1">{pkg.description}</CardDescription>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                {pkg?.is_recommended ? <Badge tone="brand">Recommended</Badge> : null}
                {pkg?.is_demonstration_pricing ? (
                  <Badge tone="warning">Illustrative pricing</Badge>
                ) : null}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y divide-stroke-subtle">
              {(pkg?.modules ?? []).map((module) => {
                const not_in_phase = !module.is_available_in_phase;
                return (
                  <li key={module.key} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-2.5 text-sm">
                      <span
                        className={
                          module.is_included
                            ? 'flex size-5 items-center justify-center rounded-full bg-success-subtle text-success-text'
                            : 'flex size-5 items-center justify-center rounded-full bg-surface-sunken text-fg-tertiary'
                        }
                        aria-hidden
                      >
                        {module.is_included ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Minus className="size-3.5" />
                        )}
                      </span>
                      <span className={module.is_included ? 'text-fg' : 'text-fg-secondary'}>
                        {module.name}
                      </span>
                    </span>
                    {not_in_phase ? (
                      <Badge tone="neutral">Not in this phase</Badge>
                    ) : module.is_included ? (
                      <Badge tone="success">Included</Badge>
                    ) : (
                      <span className="text-xs text-fg-tertiary">Not included</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* License usage */}
        <Card>
          <CardHeader>
            <CardTitle>License usage</CardTitle>
            <CardDescription>Seats assigned to people in your organization.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ProgressBar
              value={license_percent}
              tone="brand"
              label={`${summary.assigned} of ${summary.total} assigned`}
              show_value
            />
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md bg-surface-sunken px-2 py-3">
                <dt className="text-xs text-fg-tertiary">Total</dt>
                <dd className="text-lg font-semibold text-fg tabular-nums">{summary.total}</dd>
              </div>
              <div className="rounded-md bg-surface-sunken px-2 py-3">
                <dt className="text-xs text-fg-tertiary">Assigned</dt>
                <dd className="text-lg font-semibold text-fg tabular-nums">{summary.assigned}</dd>
              </div>
              <div className="rounded-md bg-surface-sunken px-2 py-3">
                <dt className="text-xs text-fg-tertiary">Available</dt>
                <dd className="text-lg font-semibold text-fg tabular-nums">{summary.available}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Quotas summary */}
      <Card>
        <CardHeader>
          <CardTitle>Usage quotas</CardTitle>
          <CardDescription>Consumption against the limits in your current package.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {quotas.map((quota) => (
            <QuotaProgress key={quota.key} quota={quota} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
