'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/feedback/alert';
import { toast } from '@/state/toast_store';
import { package_service } from '@/services';
import { format_currency } from '@/localization/formatters';
import type { Package } from '@/types';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';
import { PackageStatusBadge, SupportLevelBadge } from '@/features/platform_admin/status_badges';

function price_cell(pkg: Package, amount: number, suffix: string) {
  if (pkg.is_contact_sales) return <span className="text-fg-secondary">Contact sales</span>;
  return (
    <span className="tabular-nums">
      {format_currency(amount, { currency: pkg.currency })}
      <span className="text-fg-tertiary"> {suffix}</span>
    </span>
  );
}

function PackagesView() {
  const [rows, set_rows] = useState<Package[]>([]);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    let is_active = true;
    package_service.list().then((items) => {
      if (!is_active) return;
      set_rows(items);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  const has_demo_pricing = rows.some((p) => p.is_demonstration_pricing);

  const columns: Column<Package>[] = [
    {
      key: 'name',
      header: 'Package',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-fg">{row.name}</span>
          {row.is_recommended ? <Badge tone="brand">Recommended</Badge> : null}
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Code',
      cell: (row) => <span className="font-mono text-xs" data-ltr-field>{row.code}</span>,
    },
    { key: 'monthly_price', header: 'Monthly', align: 'end', cell: (row) => price_cell(row, row.monthly_price, '/mo') },
    { key: 'annual_price', header: 'Annual', align: 'end', cell: (row) => price_cell(row, row.annual_price, '/yr') },
    {
      key: 'included_user_licenses',
      header: 'Licenses',
      align: 'end',
      cell: (row) => <span className="tabular-nums">{row.included_user_licenses}</span>,
    },
    {
      key: 'company_limit',
      header: 'Companies',
      align: 'end',
      cell: (row) => <span className="tabular-nums">{row.company_limit}</span>,
    },
    {
      key: 'branch_limit',
      header: 'Branches',
      align: 'end',
      cell: (row) => <span className="tabular-nums">{row.branch_limit}</span>,
    },
    {
      key: 'support_level',
      header: 'Support',
      cell: (row) => <SupportLevelBadge level={row.support_level} />,
    },
    {
      key: 'package_status',
      header: 'Status',
      cell: (row) => <PackageStatusBadge status={row.package_status} />,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Packages"
        description="Commercial packages offered to organizations, with included licenses and entity limits."
        actions={
          <Button
            variant="primary"
            start_icon={<Plus className="size-4" aria-hidden />}
            onClick={() => toast.info('Create package', 'Package authoring is not available in this demo.')}
          >
            Create package
          </Button>
        }
      />

      {has_demo_pricing ? (
        <Alert tone="warning" title="Demonstration pricing">
          The prices, limits and support tiers shown below are illustrative demonstration data. They
          are not client-approved and must not be quoted to customers.
        </Alert>
      ) : null}

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(r) => r.id}
        is_loading={is_loading}
        empty_title="No packages defined"
        empty_description="Commercial packages will appear here."
        caption="Platform packages"
      />
    </div>
  );
}

export default function PackagesPage() {
  return (
    <PlatformAdminGuard>
      <PackagesView />
    </PlatformAdminGuard>
  );
}
