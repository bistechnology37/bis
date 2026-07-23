'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check, Minus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { RequirePermission } from '@/components/access/guards';
import { role_service, permission_service, people_service } from '@/services';
import type { Permission, Person, Role, RoleAssignment } from '@/types';
import { SCOPE_META, ScopeBadge, scope_label } from '@/features/people/access_shared';

function PermissionMatrix({ role, by_module }: { role: Role; by_module: Record<string, Permission[]> }) {
  const granted = useMemo(() => new Set(role.permission_keys), [role.permission_keys]);
  const modules = Object.keys(by_module).sort();

  return (
    <div className="flex flex-col gap-4">
      {modules.map((module) => {
        const permissions = by_module[module];
        const granted_count = permissions.filter((permission) => granted.has(permission.key)).length;
        return (
          <Card key={module}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="capitalize">{module}</CardTitle>
                <Badge tone={granted_count > 0 ? 'success' : 'neutral'}>
                  {granted_count}/{permissions.length} granted
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {permissions.map((permission) => {
                  const is_granted = granted.has(permission.key);
                  return (
                    <li key={permission.key} className="flex items-center gap-2 text-sm">
                      {is_granted ? (
                        <Check className="size-4 shrink-0 text-permission-granted" aria-hidden />
                      ) : (
                        <Minus className="size-4 shrink-0 text-fg-disabled" aria-hidden />
                      )}
                      <span className={is_granted ? 'text-fg' : 'text-fg-tertiary'}>
                        <span className="capitalize">{permission.action.replace(/_/g, ' ')}</span>{' '}
                        <span className="text-fg-tertiary">{permission.resource.replace(/_/g, ' ')}</span>
                      </span>
                      {permission.is_sensitive ? (
                        <Badge tone="warning" className="ms-auto">
                          Sensitive
                        </Badge>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function AssignmentsCard({ assignments, people }: { assignments: RoleAssignment[]; people: Map<string, Person> }) {
  const active = assignments.filter((assignment) => assignment.is_active);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Assignments</CardTitle>
        <CardDescription>People who currently hold this role and where.</CardDescription>
      </CardHeader>
      <CardContent>
        {active.length === 0 ? (
          <EmptyState title="No assignments" description="No one currently holds this role." />
        ) : (
          <ul className="flex flex-col divide-y divide-stroke-subtle">
            {active.map((assignment) => {
              const person = people.get(assignment.person_id);
              return (
                <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Avatar name={person?.display_name ?? 'Unknown'} src={person?.avatar_url} size="sm" />
                    <div className="min-w-0">
                      <p className="font-medium text-fg">{person?.display_name ?? 'Unknown person'}</p>
                      <p className="text-xs text-fg-tertiary">{scope_label(assignment.scope_level, assignment.scope_id)}</p>
                    </div>
                  </div>
                  <ScopeBadge level={assignment.scope_level} />
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function RoleDetail() {
  const params = useParams<{ role_id: string }>();
  const router = useRouter();
  const role_id = params.role_id;

  const [role, set_role] = useState<Role | null>(null);
  const [by_module, set_by_module] = useState<Record<string, Permission[]>>({});
  const [assignments, set_assignments] = useState<RoleAssignment[]>([]);
  const [people, set_people] = useState<Map<string, Person>>(new Map());
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([
      role_service.get(role_id),
      permission_service.permissions_by_module(),
      role_service.assignments_for_role(role_id),
      people_service.list({ page_size: 500 }),
    ])
      .then(([loaded_role, grouped, loaded_assignments, people_page]) => {
        if (!is_active) return;
        set_role(loaded_role);
        set_by_module(grouped);
        set_assignments(loaded_assignments);
        set_people(new Map(people_page.items.map((person) => [person.id, person])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, [role_id]);

  if (is_loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (is_error) {
    return <ErrorState title="Could not load role" description="Something went wrong while loading this role." />;
  }

  if (!role) {
    return (
      <EmptyState
        title="Role not found"
        description="This role does not exist or may have been removed."
        action={
          <Button variant="secondary" onClick={() => router.push('/roles')}>
            Back to roles
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs items={[{ label: 'Roles', href: '/roles' }, { label: role.name }]} />
      <PageHeader
        title={role.name}
        description={role.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{SCOPE_META[role.scope_level].label} scope</Badge>
            {role.is_custom ? <Badge tone="accent">Custom</Badge> : <Badge tone="brand">System</Badge>}
            <Badge tone="info">{role.member_count} members</Badge>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PermissionMatrix role={role} by_module={by_module} />
        </div>
        <div>
          <AssignmentsCard assignments={assignments} people={people} />
        </div>
      </div>
    </div>
  );
}

export default function RoleDetailPage() {
  return (
    <RequirePermission any_of={['access.roles.view']}>
      <RoleDetail />
    </RequirePermission>
  );
}
