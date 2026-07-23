'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus, Mail } from 'lucide-react';
import { PageHeader } from '@/components/layout/page_header';
import { DataTable, type Column } from '@/components/data/data_table';
import { Button } from '@/components/ui/button';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { ConfirmationDialog } from '@/components/ui/confirmation_dialog';
import { FormField } from '@/components/forms/form_field';
import { TextInput } from '@/components/forms/text_input';
import { Select, type SelectOption } from '@/components/forms/select';
import { PermissionGate, RequirePermission } from '@/components/access/guards';
import { use_permissions, use_actor } from '@/permissions/use_permissions';
import { membership_service, role_service } from '@/services';
import { toast } from '@/state/toast_store';
import { format_date } from '@/localization/formatters';
import {
  SEED_ORGANIZATION,
  SEED_COMPANIES,
  SEED_BRANCHES,
  SEED_DEPARTMENTS,
} from '@/mock/seed';
import type { HierarchyLevel, Invitation, Role } from '@/types';
import { invite_form_schema, type InviteFormInput } from '@/validation/access';

const STATUS_META: Record<Invitation['invitation_status'], { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  expired: { label: 'Expired', tone: 'neutral' },
  revoked: { label: 'Revoked', tone: 'danger' },
};

const SCOPE_OPTIONS: SelectOption[] = [
  { value: `organization::${SEED_ORGANIZATION.id}`, label: `Organization · ${SEED_ORGANIZATION.name}` },
  ...SEED_COMPANIES.map((company) => ({ value: `company::${company.id}`, label: `Company · ${company.display_name}` })),
  ...SEED_BRANCHES.map((branch) => ({ value: `branch::${branch.id}`, label: `Branch · ${branch.name}` })),
  ...SEED_DEPARTMENTS.map((dept) => ({ value: `department::${dept.id}`, label: `Department · ${dept.name}` })),
];

function InviteMemberModal({
  open,
  onOpenChange,
  roles,
  onInvited,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: Role[];
  onInvited: (invitation: Invitation) => void;
}) {
  const actor = use_actor();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormInput>({
    resolver: zodResolver(invite_form_schema),
    defaultValues: { email: '', role_id: '', scope: '' },
  });

  const role_options: SelectOption[] = roles.map((role) => ({ value: role.id, label: role.name }));

  async function on_submit(values: InviteFormInput) {
    const [scope_level, scope_id] = values.scope.split('::') as [HierarchyLevel, string];
    const result = await membership_service.invite(
      {
        email: values.email,
        role_id: values.role_id,
        scope_level,
        scope_id,
        organization_id: actor.organization_id || SEED_ORGANIZATION.id,
      },
      { person_id: actor.person_id, name: actor.name },
    );
    if (result.ok) {
      toast.success('Invitation sent', `An invitation was sent to ${values.email}.`);
      onInvited(result.data);
      reset();
      onOpenChange(false);
    } else {
      toast.error('Could not send invitation', result.error.message);
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
      title="Invite member"
      description="Send an email invitation to join a scope with a role."
      is_dismissable={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button form="invite-member-form" type="submit" is_loading={isSubmitting} start_icon={<Mail className="size-4" aria-hidden />}>
            Send invitation
          </Button>
        </>
      }
    >
      <form id="invite-member-form" onSubmit={handleSubmit(on_submit)} className="flex flex-col gap-4">
        <FormField label="Email address" is_required error={errors.email?.message}>
          <TextInput type="email" placeholder="name@company.com" is_ltr_field {...register('email')} />
        </FormField>
        <FormField label="Role" is_required error={errors.role_id?.message}>
          <Select options={role_options} placeholder="Select a role" {...register('role_id')} />
        </FormField>
        <FormField label="Scope" is_required error={errors.scope?.message} description="Where this role applies.">
          <Select options={SCOPE_OPTIONS} placeholder="Select a scope" {...register('scope')} />
        </FormField>
      </form>
    </Modal>
  );
}

function InvitationsList() {
  const { can } = use_permissions();
  const can_manage = can('access.invitations.create');
  const can_revoke = can('access.invitations.reject');

  const [invitations, set_invitations] = useState<Invitation[]>([]);
  const [roles, set_roles] = useState<Map<string, Role>>(new Map());
  const [role_list, set_role_list] = useState<Role[]>([]);
  const [is_loading, set_loading] = useState(true);
  const [is_error, set_error] = useState(false);
  const [is_invite_open, set_invite_open] = useState(false);
  const [revoking, set_revoking] = useState<Invitation | null>(null);

  useEffect(() => {
    let is_active = true;
    set_loading(true);
    set_error(false);
    Promise.all([
      membership_service.list_invitations({ page_size: 100 }),
      role_service.list({ page_size: 50 }),
    ])
      .then(([invitation_page, role_page]) => {
        if (!is_active) return;
        set_invitations(invitation_page.items);
        set_role_list(role_page.items);
        set_roles(new Map(role_page.items.map((role) => [role.id, role])));
      })
      .catch(() => is_active && set_error(true))
      .finally(() => is_active && set_loading(false));
    return () => {
      is_active = false;
    };
  }, []);

  async function handle_revoke(invitation: Invitation) {
    const result = await membership_service.revoke(invitation.id);
    if (result.ok) {
      set_invitations((current) => current.map((item) => (item.id === invitation.id ? result.data : item)));
      toast.success('Invitation revoked', `The invitation to ${invitation.email} was revoked.`);
    } else {
      toast.error('Could not revoke invitation', result.error.message);
    }
  }

  const columns: Column<Invitation>[] = useMemo(
    () => [
      {
        key: 'email',
        header: 'Invitee',
        cell: (row) => (
          <span className="font-medium text-fg" data-ltr-field>
            {row.email}
          </span>
        ),
      },
      {
        key: 'role',
        header: 'Role',
        cell: (row) => <span className="text-fg-secondary">{roles.get(row.role_id)?.name ?? 'Unknown role'}</span>,
      },
      {
        key: 'scope',
        header: 'Scope',
        cell: (row) => <Badge tone="neutral">{row.scope_level}</Badge>,
      },
      {
        key: 'status',
        header: 'Status',
        cell: (row) => {
          const meta = STATUS_META[row.invitation_status];
          return (
            <Badge tone={meta.tone} with_dot>
              {meta.label}
            </Badge>
          );
        },
      },
      {
        key: 'expires',
        header: 'Expires',
        cell: (row) => <span className="text-fg-secondary">{format_date(row.expires_at)}</span>,
      },
    ],
    [roles],
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Invitations"
        description="Pending and past invitations to join your organization."
        actions={
          <PermissionGate any_of={['access.invitations.create']}>
            <Button start_icon={<UserPlus className="size-4" aria-hidden />} onClick={() => set_invite_open(true)}>
              Invite member
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        columns={columns}
        rows={invitations}
        get_row_key={(row) => row.id}
        is_loading={is_loading}
        empty_title={is_error ? 'Could not load invitations' : 'No invitations yet'}
        empty_description={
          is_error
            ? 'Something went wrong while loading invitations. Please try again.'
            : can_manage
              ? 'Invite someone to join your organization to get started.'
              : 'Invitations sent to new members will appear here.'
        }
        empty_action={
          !is_error && can_manage ? (
            <Button start_icon={<UserPlus className="size-4" aria-hidden />} onClick={() => set_invite_open(true)}>
              Invite member
            </Button>
          ) : undefined
        }
        row_actions={
          can_revoke
            ? (row) =>
                row.invitation_status === 'pending' ? (
                  <Button variant="ghost" size="sm" onClick={() => set_revoking(row)}>
                    Revoke
                  </Button>
                ) : null
            : undefined
        }
      />

      {can_manage ? (
        <InviteMemberModal
          open={is_invite_open}
          onOpenChange={set_invite_open}
          roles={role_list}
          onInvited={(invitation) => set_invitations((current) => [invitation, ...current])}
        />
      ) : null}

      <ConfirmationDialog
        open={Boolean(revoking)}
        onOpenChange={(next) => !next && set_revoking(null)}
        title="Revoke invitation"
        description={revoking ? `Revoke the invitation sent to ${revoking.email}? They will no longer be able to accept it.` : ''}
        confirm_label="Revoke"
        tone="danger"
        onConfirm={async () => {
          if (revoking) await handle_revoke(revoking);
          set_revoking(null);
        }}
      />
    </div>
  );
}

export default function InvitationsPage() {
  return (
    <RequirePermission any_of={['access.invitations.view']}>
      <InvitationsList />
    </RequirePermission>
  );
}
