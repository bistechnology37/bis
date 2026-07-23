'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { BillingRecord, RegionalSettings, Subscription } from '@/types';
import { billing_service, organization_service, subscription_service } from '@/services';
import { format_currency, format_date } from '@/localization/formatters';
import { use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { DescriptionList } from '@/components/data/description_list';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/state/toast_store';

const BILLING_STATUS: Record<BillingRecord['billing_status'], { tone: BadgeTone; label: string }> = {
  paid: { tone: 'success', label: 'Paid' },
  pending: { tone: 'warning', label: 'Pending' },
  failed: { tone: 'danger', label: 'Failed' },
  refunded: { tone: 'neutral', label: 'Refunded' },
};

export default function BillingPage() {
  const { can } = use_permissions();
  const can_export = can('subscription.billing.export');

  const [records, set_records] = useState<BillingRecord[]>([]);
  const [subscription, set_subscription] = useState<Subscription | null>(null);
  const [regional, set_regional] = useState<RegionalSettings | null>(null);
  const [is_loading, set_loading] = useState(true);

  useEffect(() => {
    Promise.all([
      billing_service.list_history(),
      subscription_service.current(),
      organization_service.current(),
    ]).then(([history, current, organization]) => {
      set_records(history.items);
      set_subscription(current);
      set_regional(organization.regional);
      set_loading(false);
    });
  }, []);

  const columns: Column<BillingRecord>[] = [
    {
      key: 'code',
      header: 'Invoice',
      cell: (row) => <span className="font-medium text-fg" data-ltr-field>{row.code}</span>,
    },
    {
      key: 'period_label',
      header: 'Period',
      cell: (row) => <span className="text-fg-secondary">{row.period_label}</span>,
    },
    {
      key: 'issued_at',
      header: 'Issued',
      cell: (row) => format_date(row.issued_at, regional ?? undefined),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'end',
      cell: (row) => (
        <span className="tabular-nums">{format_currency(row.amount, regional ?? undefined, row.currency)}</span>
      ),
    },
    {
      key: 'billing_status',
      header: 'Status',
      cell: (row) => {
        const cfg = BILLING_STATUS[row.billing_status];
        return (
          <Badge tone={cfg.tone} with_dot>
            {cfg.label}
          </Badge>
        );
      },
    },
  ];

  return (
    <RequirePermission any_of={['subscription.billing.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Billing"
          description="Invoices and renewal details for your subscription."
          actions={
            can_export ? (
              <Button
                variant="outline"
                start_icon={<Download className="size-4" aria-hidden />}
                onClick={() =>
                  toast.info('Export billing', 'Exporting invoices is not available in this phase.')
                }
              >
                Export
              </Button>
            ) : undefined
          }
        />

        <Card>
          <CardHeader>
            <CardTitle>Renewal</CardTitle>
          </CardHeader>
          <CardContent>
            <DescriptionList
              columns={3}
              items={[
                {
                  term: 'Billing cycle',
                  value: subscription ? (
                    <span className="capitalize">{subscription.billing_cycle}</span>
                  ) : (
                    '—'
                  ),
                },
                {
                  term: 'Amount',
                  value: subscription
                    ? format_currency(subscription.amount, regional ?? undefined, subscription.currency)
                    : '—',
                },
                {
                  term: 'Renews on',
                  value: subscription ? format_date(subscription.renews_at, regional ?? undefined) : '—',
                },
              ]}
            />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <h2 className="text-md font-semibold text-fg">Billing history</h2>
          <DataTable
            columns={columns}
            rows={records}
            get_row_key={(row) => row.id}
            is_loading={is_loading}
            caption="Billing history"
            empty_title="No invoices yet"
            empty_description="Invoices will appear here once your subscription has been billed."
          />
        </div>
      </div>
    </RequirePermission>
  );
}
