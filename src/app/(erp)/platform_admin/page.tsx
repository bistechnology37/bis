'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  Loader,
  Users,
  KeyRound,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { MetricCard } from '@/components/data/metric_card';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Alert } from '@/components/feedback/alert';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState } from '@/components/feedback/states';
import { Button } from '@/components/ui/button';
import { platform_service } from '@/services';
import { format_relative } from '@/localization/formatters';
import type { AuditEvent } from '@/types';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';

interface TenantSummary {
  total: number;
  active: number;
  provisioning: number;
  seats: number;
}
interface LicenseOverview {
  total: number;
  assigned: number;
}

function PlatformDashboard() {
  const [summary, set_summary] = useState<TenantSummary | null>(null);
  const [licenses, set_licenses] = useState<LicenseOverview | null>(null);
  const [events, set_events] = useState<AuditEvent[]>([]);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    Promise.all([
      platform_service.tenant_summary(),
      platform_service.license_overview(),
      platform_service.platform_audit({ page_size: 6 }),
    ]).then(([tenant_summary, license_overview, audit]) => {
      if (!is_active) return;
      set_summary(tenant_summary);
      set_licenses(license_overview);
      set_events(audit.items);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  const seats_hint =
    licenses && licenses.total > 0
      ? `${Math.round((licenses.assigned / licenses.total) * 100)}% of licenses assigned`
      : undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Platform overview"
        description="Cross-tenant health for the BIS platform: tenants, seat consumption, licensing and recent platform activity."
      />

      <Alert tone="info" title="You are viewing platform metadata only">
        As the Platform Administrator you can see high-level tenant, subscription and licensing
        information. You do <strong>not</strong> automatically see any tenant&rsquo;s operational
        records. Access to a tenant&rsquo;s data requires an explicit, time-boxed and audited support
        request.
      </Alert>

      {is_loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total tenants"
            value={summary?.total ?? 0}
            icon={<Building2 className="size-5" aria-hidden />}
          />
          <MetricCard
            label="Active tenants"
            value={summary?.active ?? 0}
            icon={<CheckCircle2 className="size-5" aria-hidden />}
          />
          <MetricCard
            label="Provisioning"
            value={summary?.provisioning ?? 0}
            icon={<Loader className="size-5" aria-hidden />}
            hint="Awaiting activation"
          />
          <MetricCard
            label="Seats in use"
            value={summary?.seats ?? 0}
            icon={<Users className="size-5" aria-hidden />}
            hint="Across all tenants"
          />
        </div>
      )}

      {is_loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MetricCard
            label="Licenses provisioned"
            value={licenses?.total ?? 0}
            icon={<KeyRound className="size-5" aria-hidden />}
            hint="Platform-wide"
          />
          <MetricCard
            label="Licenses assigned"
            value={licenses?.assigned ?? 0}
            icon={<ShieldCheck className="size-5" aria-hidden />}
            hint={seats_hint}
          />
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle>Recent platform activity</CardTitle>
            <CardDescription>Audit events recorded across the platform.</CardDescription>
          </div>
          <Button variant="link" size="sm" as_child>
            <Link href="/platform_admin/audit">
              View all
              <ArrowUpRight className="size-4 rtl-flip" aria-hidden />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {is_loading ? (
            <div className="flex flex-col gap-3 px-5 py-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="px-5 py-4">
              <EmptyState title="No platform activity yet" />
            </div>
          ) : (
            <ul className="divide-y divide-stroke-subtle">
              {events.map((event) => (
                <li key={event.id} className="flex items-start justify-between gap-4 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">{event.summary}</p>
                    <p className="mt-0.5 text-xs text-fg-tertiary">
                      {event.actor_name} &middot; {event.resource_label}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-xs text-fg-tertiary">
                    {format_relative(event.occurred_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PlatformAdminPage() {
  return (
    <PlatformAdminGuard>
      <PlatformDashboard />
    </PlatformAdminGuard>
  );
}
