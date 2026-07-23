'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Mail, Phone, Smartphone, Printer, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status_badge';
import { Button } from '@/components/ui/button';
import { DescriptionList, type DescriptionItem } from '@/components/data/description_list';
import { Skeleton } from '@/components/feedback/skeleton';
import { EmptyState, ErrorState } from '@/components/feedback/states';
import { Alert } from '@/components/feedback/alert';
import { RequirePermission } from '@/components/access/guards';
import { people_service, role_service, audit_service } from '@/services';
import { find_country, find_language } from '@/config/reference_data';
import { format_datetime, format_relative } from '@/localization/formatters';
import { SEED_ORGANIZATION } from '@/mock/seed';
import type { AuditEvent, ContactMethod, PersonWithAccess, Role } from '@/types';
import {
  Tabs,
  type TabItem,
  PersonTypeBadge,
  AccountStatusBadge,
  AUTH_PROVIDER_LABEL,
  MEMBERSHIP_TYPE_META,
  ScopeBadge,
  scope_label,
  audit_action_dot_class,
  audit_action_label,
} from '@/features/people/access_shared';

const CONTACT_ICON: Record<ContactMethod['kind'], typeof Mail> = {
  email: Mail,
  mobile: Smartphone,
  phone: Phone,
  fax: Printer,
};

function OverviewTab({ person }: { person: PersonWithAccess }) {
  const items: DescriptionItem[] = [
    { term: 'Display name', value: person.display_name },
    { term: 'Full name', value: [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ') },
    { term: 'Reference code', value: <span data-ltr-field>{person.code}</span> },
    { term: 'Person type', value: <PersonTypeBadge type={person.person_type} /> },
    { term: 'Preferred language', value: find_language(person.preferred_language)?.name ?? person.preferred_language },
    { term: 'Country', value: person.country ? (find_country(person.country)?.name ?? person.country) : '—' },
    { term: 'City', value: person.city ?? '—' },
    { term: 'Record status', value: <StatusBadge status={person.status} /> },
    { term: 'Added', value: format_datetime(person.created_at) },
    { term: 'Last updated', value: format_datetime(person.updated_at) },
  ];
  return (
    <Card>
      <CardContent className="pt-6">
        <DescriptionList items={items} columns={2} />
      </CardContent>
    </Card>
  );
}

function ContactMethodsTab({ person }: { person: PersonWithAccess }) {
  if (person.contact_methods.length === 0) {
    return <EmptyState title="No contact methods" description="No email or phone numbers are recorded for this person." />;
  }
  return (
    <div className="flex flex-col gap-3">
      {person.contact_methods.map((method) => {
        const Icon = CONTACT_ICON[method.kind];
        return (
          <Card key={method.id}>
            <CardContent className="flex items-center justify-between gap-4 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-fg-secondary">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-fg" data-ltr-field>
                    {method.value}
                  </p>
                  <p className="text-xs capitalize text-fg-tertiary">
                    {method.kind}
                    {method.label ? ` · ${method.label}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {method.is_primary ? <Badge tone="brand">Primary</Badge> : null}
                {method.is_verified ? (
                  <Badge tone="success" with_dot>
                    Verified
                  </Badge>
                ) : (
                  <Badge tone="warning" with_dot>
                    Unverified
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function AddressesTab() {
  return (
    <EmptyState
      title="No addresses on file"
      description="Personal addresses are not captured on the person record in this phase. Company and branch addresses live under Enterprise."
    />
  );
}

function IdentificationTab({ person }: { person: PersonWithAccess }) {
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="info" title="Identification lives in a future module">
        Passport, national ID and visa records are intentionally kept out of the person model. They
        will be managed by a dedicated Identification & Documents module.
      </Alert>
      <Card>
        <CardContent className="pt-6">
          <DescriptionList
            items={[
              {
                term: 'Identification on file',
                value: person.has_identification_on_file ? (
                  <Badge tone="success" with_dot>
                    On file
                  </Badge>
                ) : (
                  <Badge tone="neutral" with_dot>
                    None recorded
                  </Badge>
                ),
              },
            ]}
            columns={1}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function UserAccountTab({ person }: { person: PersonWithAccess }) {
  const account = person.account;
  if (!account) {
    return (
      <EmptyState
        title="No user account"
        description="This person cannot sign in — they have no user account. Invite them from the Invitations page to grant access."
      />
    );
  }
  const items: DescriptionItem[] = [
    { term: 'Email', value: <span data-ltr-field>{account.email}</span>, badge: account.is_email_verified ? <Badge tone="success">Verified</Badge> : <Badge tone="warning">Unverified</Badge> },
    { term: 'Username', value: account.username ? <span data-ltr-field>{account.username}</span> : '—' },
    { term: 'Account status', value: <AccountStatusBadge status={account.account_status} /> },
    { term: 'Sign-in method', value: AUTH_PROVIDER_LABEL[account.auth_provider] },
    { term: 'Multi-factor auth', value: account.mfa_enabled ? <Badge tone="success" with_dot>Enabled</Badge> : <Badge tone="warning" with_dot>Disabled</Badge> },
    { term: 'Last sign-in', value: account.last_login_at ? format_datetime(account.last_login_at) : 'Never' },
  ];
  return (
    <Card>
      <CardContent className="pt-6">
        <DescriptionList items={items} columns={2} />
      </CardContent>
    </Card>
  );
}

function MembershipsTab({ person }: { person: PersonWithAccess }) {
  if (person.memberships.length === 0) {
    return <EmptyState title="No memberships" description="This person is not a member of any organization or company." />;
  }
  return (
    <div className="flex flex-col gap-3">
      {person.memberships.map((membership) => {
        const type_meta = MEMBERSHIP_TYPE_META[membership.membership_type];
        return (
          <Card key={membership.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-medium text-fg">
                  {membership.organization_id === SEED_ORGANIZATION.id ? SEED_ORGANIZATION.name : 'Organization'}
                  {membership.company_id ? ` · ${scope_label('company', membership.company_id)}` : ''}
                </p>
                <p className="text-xs text-fg-tertiary" data-ltr-field>
                  {membership.code}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge tone={type_meta.tone}>{type_meta.label}</Badge>
                {membership.is_primary ? <Badge tone="info">Primary</Badge> : null}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function RolesTab({ person, roles }: { person: PersonWithAccess; roles: Map<string, Role> }) {
  const active = person.role_assignments.filter((a) => a.is_active);
  if (active.length === 0) {
    return <EmptyState title="No roles assigned" description="This person has no active role assignments." />;
  }
  return (
    <div className="flex flex-col gap-3">
      {active.map((assignment) => {
        const role = roles.get(assignment.role_id);
        return (
          <Card key={assignment.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-medium text-fg">{role?.name ?? 'Unknown role'}</p>
                <p className="text-xs text-fg-tertiary">{scope_label(assignment.scope_level, assignment.scope_id)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <ScopeBadge level={assignment.scope_level} />
                <Badge tone="success" with_dot>
                  Active
                </Badge>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ActivityTab({ events, is_loading }: { events: AuditEvent[]; is_loading: boolean }) {
  if (is_loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }
  if (events.length === 0) {
    return <EmptyState title="No activity" description="No audit events have been recorded for this person as an actor." />;
  }
  return (
    <ol className="flex flex-col gap-4">
      {events.map((event) => (
        <li key={event.id} className="flex gap-3">
          <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${audit_action_dot_class(event.action)}`} aria-hidden />
          <div className="min-w-0 flex-1 border-b border-stroke-subtle pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-fg">{event.summary}</p>
              <time className="text-xs text-fg-tertiary" dateTime={event.occurred_at}>
                {format_relative(event.occurred_at)}
              </time>
            </div>
            <p className="mt-0.5 text-xs capitalize text-fg-secondary">
              {audit_action_label(event.action)} · {event.resource_label}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function PersonProfile() {
  const params = useParams<{ person_id: string }>();
  const router = useRouter();
  const person_id = params.person_id;

  const [person, set_person] = useState<PersonWithAccess | null>(null);
  const [roles, set_roles] = useState<Map<string, Role>>(new Map());
  const [events, set_events] = useState<AuditEvent[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_activity_loading, set_activity_loading] = useState(true);
  const [is_error, set_error] = useState(false);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([people_service.get_with_access(person_id), role_service.list({ page_size: 50 })])
      .then(([loaded, role_page]) => {
        if (!is_active) return;
        set_person(loaded);
        set_roles(new Map(role_page.items.map((r) => [r.id, r])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, [person_id]);

  useEffect(() => {
    let is_active = true;
    set_activity_loading(true);
    audit_service
      .list({ page_size: 200 })
      .then((page) => {
        if (!is_active) return;
        set_events(page.items.filter((event) => event.actor_person_id === person_id));
      })
      .finally(() => is_active && set_activity_loading(false));
    return () => {
      is_active = false;
    };
  }, [person_id]);

  const tabs: TabItem[] = useMemo(() => {
    if (!person) return [];
    return [
      { value: 'overview', label: 'Overview', content: <OverviewTab person={person} /> },
      { value: 'contact', label: 'Contact methods', content: <ContactMethodsTab person={person} /> },
      { value: 'addresses', label: 'Addresses', content: <AddressesTab /> },
      { value: 'identification', label: 'Identification', content: <IdentificationTab person={person} /> },
      { value: 'account', label: 'User account', content: <UserAccountTab person={person} /> },
      { value: 'memberships', label: 'Memberships', content: <MembershipsTab person={person} /> },
      { value: 'roles', label: 'Roles', content: <RolesTab person={person} roles={roles} /> },
      { value: 'activity', label: 'Activity', content: <ActivityTab events={events} is_loading={is_activity_loading} /> },
    ];
  }, [person, roles, events, is_activity_loading]);

  if (is_loading) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (is_error) {
    return <ErrorState title="Could not load profile" description="Something went wrong while loading this person." />;
  }

  if (!person) {
    return (
      <EmptyState
        title="Person not found"
        description="This person does not exist or may have been removed."
        action={
          <Button variant="secondary" onClick={() => router.push('/people')}>
            Back to people
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs items={[{ label: 'People', href: '/people' }, { label: person.display_name }]} />
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <Avatar name={person.display_name} src={person.avatar_url} size="lg" />
            <span className="flex flex-col">
              <span>{person.display_name}</span>
              <span className="flex items-center gap-2 text-sm font-normal">
                <PersonTypeBadge type={person.person_type} />
                {person.has_identification_on_file ? (
                  <span className="inline-flex items-center gap-1 text-xs text-fg-tertiary">
                    <ShieldCheck className="size-3.5" aria-hidden /> ID on file
                  </span>
                ) : null}
                {person.account ? (
                  <span className="inline-flex items-center gap-1 text-xs text-fg-tertiary">
                    <CheckCircle2 className="size-3.5" aria-hidden /> Has account
                  </span>
                ) : null}
              </span>
            </span>
          </span>
        }
      />
      <Tabs tabs={tabs} />
    </div>
  );
}

export default function PersonProfilePage() {
  return (
    <RequirePermission any_of={['access.people.view']}>
      <PersonProfile />
    </RequirePermission>
  );
}
