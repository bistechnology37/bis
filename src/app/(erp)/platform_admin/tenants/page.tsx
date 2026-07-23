'use client';

import { useEffect, useState } from 'react';
import { LifeBuoy, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { DescriptionList } from '@/components/data/description_list';
import { Drawer } from '@/components/ui/drawer';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/feedback/alert';
import { toast } from '@/state/toast_store';
import { platform_service } from '@/services';
import { format_date } from '@/localization/formatters';
import type { Tenant } from '@/types';
import { PlatformAdminGuard } from '@/features/platform_admin/platform_guard';
import { TenantStatusBadge } from '@/features/platform_admin/status_badges';

function TenantsView() {
  const [rows, set_rows] = useState<Tenant[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [selected, set_selected] = useState<Tenant | null>(null);
  const [is_confirm_open, set_confirm_open] = useState(false);

  useEffect(() => {
    let is_active = true;
    platform_service.list_tenants({ page_size: 50 }).then((page) => {
      if (!is_active) return;
      set_rows(page.items);
      set_loading(false);
    });
    return () => {
      is_active = false;
    };
  }, []);

  function request_support_access() {
    // Mock: a real request would open a time-boxed, approval-gated workflow.
    toast.success(
      'Support access request submitted for approval',
      selected
        ? `A time-boxed, audited access request for ${selected.organization_name} is pending approval.`
        : undefined,
    );
    set_confirm_open(false);
    set_selected(null);
  }

  const columns: Column<Tenant>[] = [
    {
      key: 'code',
      header: 'Code',
      cell: (row) => <span className="font-mono text-xs" data-ltr-field>{row.code}</span>,
    },
    {
      key: 'organization_name',
      header: 'Organization',
      cell: (row) => <span className="font-medium text-fg">{row.organization_name}</span>,
    },
    { key: 'package_name', header: 'Package', cell: (row) => row.package_name },
    { key: 'region', header: 'Region', cell: (row) => row.region },
    {
      key: 'tenant_status',
      header: 'Status',
      cell: (row) => <TenantStatusBadge status={row.tenant_status} />,
    },
    {
      key: 'seats',
      header: 'Seats',
      align: 'end',
      cell: (row) => (
        <span className="tabular-nums">
          {row.seats_used} / {row.seats_total}
        </span>
      ),
    },
    {
      key: 'company_count',
      header: 'Companies',
      align: 'end',
      cell: (row) => <span className="tabular-nums">{row.company_count}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tenants"
        description="Every organization provisioned on the platform. Select a tenant to view high-level details and request controlled support access."
      />

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(r) => r.id}
        is_loading={is_loading}
        onRowClick={(row) => set_selected(row)}
        empty_title="No tenants provisioned"
        empty_description="Provisioned organizations will appear here."
        caption="Platform tenants"
      />

      <Drawer
        open={selected !== null && !is_confirm_open}
        onOpenChange={(open) => {
          if (!open) set_selected(null);
        }}
        title={selected?.organization_name ?? 'Tenant'}
        description={selected ? `${selected.code} · ${selected.region}` : undefined}
        footer={
          selected ? (
            <Button
              variant="primary"
              start_icon={<LifeBuoy className="size-4" aria-hidden />}
              onClick={() => set_confirm_open(true)}
            >
              Request controlled support access
            </Button>
          ) : null
        }
      >
        {selected ? (
          <div className="flex flex-col gap-5">
            <Alert tone="warning" title="High-level information only">
              Operational records for this tenant are never shown here. Use a controlled support
              request to obtain time-boxed, audited access.
            </Alert>
            <DescriptionList
              items={[
                { term: 'Tenant code', value: <span className="font-mono" data-ltr-field>{selected.code}</span> },
                { term: 'Organization', value: selected.organization_name },
                { term: 'Package', value: selected.package_name },
                { term: 'Region', value: selected.region },
                { term: 'Status', value: <TenantStatusBadge status={selected.tenant_status} /> },
                { term: 'Seats used', value: `${selected.seats_used} / ${selected.seats_total}` },
                { term: 'Companies', value: String(selected.company_count) },
                {
                  term: 'Activated',
                  value: selected.activated_at ? format_date(selected.activated_at) : 'Not activated',
                },
              ]}
            />
          </div>
        ) : null}
      </Drawer>

      <ConfirmationDialog
        open={is_confirm_open}
        onOpenChange={set_confirm_open}
        title="Request controlled support access"
        confirm_label="Submit request"
        cancel_label="Cancel"
        onConfirm={request_support_access}
        body={
          <div className="flex flex-col gap-3 text-sm text-fg-secondary">
            <p className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning-icon" aria-hidden />
              <span>
                This raises a <strong>time-boxed, audited</strong> request to access
                {selected ? ` ${selected.organization_name}` : ' this tenant'}&rsquo;s environment.
                Access is granted only after approval, is limited in duration, and every action is
                recorded in the audit trail.
              </span>
            </p>
            <p>No operational data is exposed until the request is approved.</p>
          </div>
        }
      />
    </div>
  );
}

export default function TenantsPage() {
  return (
    <PlatformAdminGuard>
      <TenantsView />
    </PlatformAdminGuard>
  );
}
