'use client';

import { useCallback, useEffect, useState } from 'react';
import type { License, Person } from '@/types';
import { people_service, subscription_service } from '@/services';
import { use_permissions } from '@/permissions/use_permissions';
import { RequirePermission } from '@/components/access/guards';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { MetricCard } from '@/components/data/metric_card';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { FormField } from '@/components/forms/form_field';
import { Select } from '@/components/forms/select';
import { toast } from '@/state/toast_store';

const LICENSE_STATUS: Record<License['license_status'], { tone: BadgeTone; label: string }> = {
  available: { tone: 'neutral', label: 'Available' },
  assigned: { tone: 'success', label: 'Assigned' },
  suspended: { tone: 'danger', label: 'Suspended' },
};

const LICENSE_TYPE_LABEL: Record<License['license_type'], string> = {
  full: 'Full',
  limited: 'Limited',
  external: 'External',
};

export default function LicensesPage() {
  const { can } = use_permissions();
  const can_assign = can('subscription.licenses.assign');

  const [licenses, set_licenses] = useState<License[]>([]);
  const [people, set_people] = useState<Person[]>([]);
  const [summary, set_summary] = useState({ total: 0, assigned: 0, available: 0 });
  const [is_loading, set_loading] = useState(true);

  const [assign_target, set_assign_target] = useState<License | null>(null);
  const [selected_person, set_selected_person] = useState('');
  const [is_saving, set_saving] = useState(false);

  const load = useCallback(() => {
    return Promise.all([
      subscription_service.list_licenses({ page_size: 200, status: 'all' }),
      people_service.list({ page_size: 200 }),
      subscription_service.license_summary(),
    ]).then(([license_page, people_page, license_summary]) => {
      set_licenses(license_page.items);
      set_people(people_page.items);
      set_summary(license_summary);
      set_loading(false);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const person_name = useCallback(
    (person_id: string | null) => {
      if (!person_id) return null;
      return people.find((p) => p.id === person_id)?.display_name ?? null;
    },
    [people],
  );

  function open_assign(license: License) {
    set_assign_target(license);
    set_selected_person('');
  }

  async function confirm_assign() {
    if (!assign_target || !selected_person) return;
    set_saving(true);
    const result = await subscription_service.assign_license(assign_target.id, selected_person);
    set_saving(false);
    if (result.ok) {
      const name = person_name(selected_person) ?? 'the selected person';
      toast.success('License assigned', `${assign_target.code} is now assigned to ${name}.`);
      set_assign_target(null);
      await load();
    } else {
      toast.error('Could not assign license', result.error.message);
    }
  }

  const columns: Column<License>[] = [
    {
      key: 'code',
      header: 'License',
      cell: (row) => <span className="font-medium text-fg" data-ltr-field>{row.code}</span>,
    },
    {
      key: 'license_type',
      header: 'Type',
      cell: (row) => <span className="text-fg-secondary">{LICENSE_TYPE_LABEL[row.license_type]}</span>,
    },
    {
      key: 'assigned_person',
      header: 'Assigned to',
      cell: (row) => {
        const name = person_name(row.assigned_person_id);
        return name ? (
          <span className="text-fg">{name}</span>
        ) : (
          <span className="text-fg-tertiary">Unassigned</span>
        );
      },
    },
    {
      key: 'license_status',
      header: 'Status',
      align: 'start',
      cell: (row) => {
        const cfg = LICENSE_STATUS[row.license_status];
        return (
          <Badge tone={cfg.tone} with_dot>
            {cfg.label}
          </Badge>
        );
      },
    },
  ];

  const eligible_people = people.filter((p) => {
    // A person who already holds an active license should not be re-offered.
    return !licenses.some(
      (l) => l.assigned_person_id === p.id && l.license_status === 'assigned',
    );
  });

  return (
    <RequirePermission any_of={['subscription.licenses.view']}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Licenses"
          description="Seats included in your subscription and the people they are assigned to."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricCard label="Total licenses" value={summary.total} />
          <MetricCard label="Assigned" value={summary.assigned} />
          <MetricCard label="Available" value={summary.available} />
        </div>

        <DataTable
          columns={columns}
          rows={licenses}
          get_row_key={(row) => row.id}
          is_loading={is_loading}
          caption="Subscription licenses"
          empty_title="No licenses"
          empty_description="This subscription has no licenses yet."
          row_actions={
            can_assign
              ? (row) =>
                  row.license_status === 'available' ? (
                    <Button size="sm" variant="outline" onClick={() => open_assign(row)}>
                      Assign
                    </Button>
                  ) : null
              : undefined
          }
        />
      </div>

      <Modal
        open={assign_target !== null}
        onOpenChange={(open) => !open && set_assign_target(null)}
        title="Assign license"
        description={assign_target ? `Assign ${assign_target.code} to a person.` : undefined}
        is_dismissable={!is_saving}
        footer={
          <>
            <Button variant="ghost" onClick={() => set_assign_target(null)} disabled={is_saving}>
              Cancel
            </Button>
            <Button
              onClick={confirm_assign}
              is_loading={is_saving}
              disabled={!selected_person || is_saving}
            >
              Assign license
            </Button>
          </>
        }
      >
        <FormField label="Person">
          <Select
            value={selected_person}
            onChange={(e) => set_selected_person(e.target.value)}
            placeholder="Select a person"
            options={eligible_people.map((p) => ({ value: p.id, label: p.display_name }))}
          />
        </FormField>
      </Modal>
    </RequirePermission>
  );
}
