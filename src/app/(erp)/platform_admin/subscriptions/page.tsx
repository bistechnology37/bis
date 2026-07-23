'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { Badge } from '@/components/ui/badge';
import { platform_service, package_service } from '@/services';
import { format_currency, format_date } from '@/localization/formatters';
import type { Subscription } from '@/types';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';
import { SubscriptionStatusBadge } from '@/features/platform_admin/status_badges';

const BILLING_LABEL: Record<Subscription['billing_cycle'], string> = {
  monthly: 'Monthly',
  annual: 'Annual',
};

function SubscriptionsView() {
  const [rows, set_rows] = useState<Subscription[]>([]);
  const [org_names, set_org_names] = useState<Record<string, string>>({});
  const [package_names, set_package_names] = useState<Record<string, string>>({});
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    Promise.all([
      platform_service.list_subscriptions(),
      platform_service.list_tenants({ page_size: 100 }),
      package_service.list(),
    ]).then(([subscriptions, tenants, packages]) => {
      if (!is_active) return;
      set_rows(subscriptions);
      set_org_names(
        Object.fromEntries(tenants.items.map((t) => [t.organization_id, t.organization_name])),
      );
      set_package_names(Object.fromEntries(packages.map((p) => [p.id, p.name])));
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  const columns: Column<Subscription>[] = [
    {
      key: 'code',
      header: 'Code',
      cell: (row) => <span className="font-mono text-xs" data-ltr-field>{row.code}</span>,
    },
    {
      key: 'organization',
      header: 'Organization',
      cell: (row) => (
        <span className="font-medium text-fg">{org_names[row.organization_id] ?? row.organization_id}</span>
      ),
    },
    {
      key: 'package',
      header: 'Package',
      cell: (row) => package_names[row.package_id] ?? row.package_id,
    },
    {
      key: 'billing_cycle',
      header: 'Billing',
      cell: (row) => <Badge tone="neutral">{BILLING_LABEL[row.billing_cycle]}</Badge>,
    },
    {
      key: 'subscription_status',
      header: 'Status',
      cell: (row) => <SubscriptionStatusBadge status={row.subscription_status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'end',
      cell: (row) => (
        <span className="tabular-nums">{format_currency(row.amount, { currency: row.currency })}</span>
      ),
    },
    {
      key: 'renews_at',
      header: 'Renews',
      cell: (row) => format_date(row.renews_at),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Subscriptions"
        description="Active and pending subscriptions across every tenant on the platform."
      />

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(r) => r.id}
        is_loading={is_loading}
        empty_title="No subscriptions"
        empty_description="Tenant subscriptions will appear here."
        caption="Platform subscriptions"
      />
    </div>
  );
}

export default function SubscriptionsPage() {
  return (
    <PlatformAdminGuard>
      <SubscriptionsView />
    </PlatformAdminGuard>
  );
}
