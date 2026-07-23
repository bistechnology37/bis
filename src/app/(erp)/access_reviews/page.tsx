'use client';

import { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { MetricCard } from '@/components/data/metric_card';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RequirePermission } from '@/components/access/guards';
import { use_permissions } from '@/permissions/use_permissions';
import { role_service, people_service } from '@/services';
import { toast } from '@/state/toast_store';
import { format_relative } from '@/localization/formatters';
import type { Person, Role, RoleAssignment } from '@/types';
import { ScopeBadge, scope_label } from '@/features/people/access_shared';

type ReviewDecision = 'pending' | 'approved' | 'rejected';

interface ReviewRow {
  assignment: RoleAssignment;
  role: Role | undefined;
  person: Person | undefined;
}

function AccessReviews() {
  const { can } = use_permissions();
  const can_decide = can('access.access_reviews.approve') || can('access.access_reviews.reject');
  const can_approve = can('access.access_reviews.approve');
  const can_reject = can('access.access_reviews.reject');

  const [rows, set_rows] = useState<ReviewRow[]>([]);
  const [decisions, set_decisions] = useState<Record<string, ReviewDecision>>({});
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([role_service.list({ page_size: 50 }), people_service.list({ page_size: 500 })])
      .then(async ([role_page, people_page]) => {
        const role_map = new Map(role_page.items.map((role) => [role.id, role]));
        const person_map = new Map(people_page.items.map((person) => [person.id, person]));
        const nested = await Promise.all(role_page.items.map((role) => role_service.assignments_for_role(role.id)));
        if (!is_active) return;
        const review_rows: ReviewRow[] = nested
          .flat()
          .filter((assignment) => assignment.is_active)
          .map((assignment) => ({
            assignment,
            role: role_map.get(assignment.role_id),
            person: person_map.get(assignment.person_id),
          }));
        set_rows(review_rows);
        set_decisions(Object.fromEntries(review_rows.map((row) => [row.assignment.id, 'pending' as ReviewDecision])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  function decide(row: ReviewRow, decision: ReviewDecision) {
    set_decisions((current) => ({ ...current, [row.assignment.id]: decision }));
    const name = row.person?.display_name ?? 'member';
    const role_name = row.role?.name ?? 'role';
    if (decision === 'approved') {
      toast.success('Access approved', `Confirmed ${role_name} for ${name}.`);
    } else {
      toast.warning('Access rejected', `Flagged ${role_name} for ${name} for removal.`);
    }
  }

  const counts = useMemo(() => {
    const values = Object.values(decisions);
    return {
      pending: values.filter((value) => value === 'pending').length,
      approved: values.filter((value) => value === 'approved').length,
      rejected: values.filter((value) => value === 'rejected').length,
    };
  }, [decisions]);

  const columns: Column<ReviewRow>[] = useMemo(
    () => [
      {
        key: 'person',
        header: 'Member',
        cell: (row) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.person?.display_name ?? 'Unknown'} src={row.person?.avatar_url} size="sm" />
            <span className="font-medium text-fg">{row.person?.display_name ?? 'Unknown person'}</span>
          </div>
        ),
      },
      {
        key: 'role',
        header: 'Role',
        cell: (row) => <span className="text-fg-secondary">{row.role?.name ?? 'Unknown role'}</span>,
      },
      {
        key: 'scope',
        header: 'Scope',
        cell: (row) => (
          <div className="flex flex-col gap-0.5">
            <ScopeBadge level={row.assignment.scope_level} />
            <span className="text-xs text-fg-tertiary">{scope_label(row.assignment.scope_level, row.assignment.scope_id)}</span>
          </div>
        ),
      },
      {
        key: 'granted',
        header: 'Granted',
        cell: (row) => <span className="text-fg-secondary">{format_relative(row.assignment.created_at)}</span>,
      },
      {
        key: 'decision',
        header: 'Review',
        align: 'end',
        cell: (row) => {
          const decision = decisions[row.assignment.id] ?? 'pending';
          if (decision === 'approved') return <Badge tone="success" with_dot>Approved</Badge>;
          if (decision === 'rejected') return <Badge tone="danger" with_dot>Rejected</Badge>;
          return <Badge tone="warning" with_dot>Pending</Badge>;
        },
      },
    ],
    [decisions],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Access reviews"
        description="Periodic review of who holds which role and where. Approve to confirm, or reject to flag access for removal."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label="Awaiting review" value={counts.pending} icon={<ClipboardCheck className="size-4.5" aria-hidden />} />
        <MetricCard label="Approved" value={counts.approved} icon={<CheckCircle2 className="size-4.5" aria-hidden />} />
        <MetricCard label="Rejected" value={counts.rejected} icon={<XCircle className="size-4.5" aria-hidden />} />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        get_row_key={(row) => row.assignment.id}
        is_loading={is_loading}
        empty_title={is_error ? 'Could not load access reviews' : 'Nothing to review'}
        empty_description={
          is_error
            ? 'Something went wrong while loading assignments. Please try again.'
            : 'Active role assignments awaiting review will appear here.'
        }
        row_actions={
          can_decide
            ? (row) => {
                const decision = decisions[row.assignment.id] ?? 'pending';
                if (decision !== 'pending') {
                  return (
                    <Button variant="ghost" size="sm" onClick={() => decide(row, 'pending')}>
                      Reset
                    </Button>
                  );
                }
                return (
                  <div className="flex items-center justify-end gap-1.5">
                    {can_approve ? (
                      <Button variant="secondary" size="sm" onClick={() => decide(row, 'approved')}>
                        Approve
                      </Button>
                    ) : null}
                    {can_reject ? (
                      <Button variant="ghost" size="sm" onClick={() => decide(row, 'rejected')}>
                        Reject
                      </Button>
                    ) : null}
                  </div>
                );
              }
            : undefined
        }
      />
    </div>
  );
}

export default function AccessReviewsPage() {
  return (
    <RequirePermission any_of={['access.access_reviews.view']}>
      <AccessReviews />
    </RequirePermission>
  );
}
