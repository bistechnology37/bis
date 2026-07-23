'use client';

import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, CircleSlash } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { MetricCard } from '@/components/data/metric_card';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Alert } from '@/components/feedback/alert';
import { Skeleton } from '@/components/feedback/skeleton';
import { platform_service } from '@/services';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';

interface LicenseOverview {
  total: number;
  assigned: number;
}

function LicensesView() {
  const [overview, set_overview] = useState<LicenseOverview | null>(null);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    platform_service.license_overview().then((data) => {
      if (!is_active) return;
      set_overview(data);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  const total = overview?.total ?? 0;
  const assigned = overview?.assigned ?? 0;
  const available = Math.max(total - assigned, 0);
  const utilization = total > 0 ? Math.round((assigned / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Licenses"
        description="Platform-wide licensing overview: how many user licenses exist and how many are currently assigned."
      />

      {is_loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricCard
            label="Licenses provisioned"
            value={total}
            icon={<KeyRound className="size-5" aria-hidden />}
            hint="Across all tenants"
          />
          <MetricCard
            label="Assigned"
            value={assigned}
            icon={<ShieldCheck className="size-5" aria-hidden />}
            hint={`${utilization}% utilization`}
          />
          <MetricCard
            label="Available"
            value={available}
            icon={<CircleSlash className="size-5" aria-hidden />}
            hint="Unassigned licenses"
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>How platform licensing works</CardTitle>
          <CardDescription>What these numbers do and do not represent.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm text-fg-secondary">
          <p>
            These totals are aggregated licence counts derived from every tenant&rsquo;s
            subscription. They let the platform team gauge overall seat consumption and capacity
            without opening any individual tenant.
          </p>
          <p>
            A license is <strong>assigned</strong> when it is bound to a person inside a tenant, and
            <strong> available</strong> when it is provisioned but not yet in use. Per-person
            assignment details live inside each tenant and are not visible from the platform surface.
          </p>
          <Alert tone="info" title="Tenant-scoped detail is not shown here">
            To review who holds a specific licence you must raise a controlled, time-boxed and
            audited support request from the Tenants page.
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LicensesPage() {
  return (
    <PlatformAdminGuard>
      <LicensesView />
    </PlatformAdminGuard>
  );
}
