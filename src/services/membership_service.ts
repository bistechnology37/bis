import type { Invitation, ListQuery, Membership, Paginated, Result, RoleAssignment } from '@/types';
import { fail, service_error } from '@/types';
import {
  membership_repository,
  invitation_repository,
  role_assignment_repository,
  role_repository,
} from '@/repositories';
import { base_record } from '@/mock/factories';
import { generate_business_code, generate_reference, generate_uuid } from '@/lib/ids';
import { mock_call, mock_read } from './mock_call';
import { record_audit } from './audit_service';

export const membership_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Membership>> {
    return mock_read(() => membership_repository.list(query));
  },
  async list_invitations(query: ListQuery = {}): Promise<Paginated<Invitation>> {
    return mock_read(() => invitation_repository.list({ status: 'all', ...query }));
  },
  async pending_invitation_count(): Promise<number> {
    return mock_read(
      () => invitation_repository.find_where((i) => i.invitation_status === 'pending').length,
    );
  },

  async invite(
    input: { email: string; role_id: string; scope_level: Invitation['scope_level']; scope_id: string; organization_id: string },
    actor: { person_id: string; name: string },
  ): Promise<Result<Invitation>> {
    const exists = invitation_repository.find_where(
      (i) => i.email.toLowerCase() === input.email.toLowerCase() && i.invitation_status === 'pending',
    );
    if (exists.length) {
      return fail(service_error('already_exists', 'A pending invitation already exists for this email.'));
    }
    return mock_call(() => {
      const invitation: Invitation & Record<string, unknown> = {
        ...base_record({ id: generate_uuid() }),
        email: input.email,
        organization_id: input.organization_id,
        scope_level: input.scope_level,
        scope_id: input.scope_id,
        role_id: input.role_id,
        invited_by: actor.person_id,
        invitation_status: 'pending',
        expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
      } as Invitation & Record<string, unknown>;
      invitation_repository.insert(invitation);
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'invite',
        resource_type: 'invitation', resource_id: invitation.id, resource_label: input.email,
        scope_level: input.scope_level, scope_id: input.scope_id, summary: `Invited ${input.email}`,
      });
      return invitation as Invitation;
    }, { is_mutation: true });
  },

  async revoke(id: string): Promise<Result<Invitation>> {
    return mock_call(() => {
      const updated = invitation_repository.update(id, { invitation_status: 'revoked' } as Partial<Invitation & Record<string, unknown>>);
      if (!updated) throw new Error('Invitation not found');
      return updated as Invitation;
    }, { is_mutation: true });
  },

  async assign_role(
    input: { person_id: string; membership_id: string; role_id: string; scope_level: RoleAssignment['scope_level']; scope_id: string },
    actor: { person_id: string; name: string },
  ): Promise<Result<RoleAssignment>> {
    return mock_call(() => {
      const assignment: RoleAssignment & Record<string, unknown> = {
        ...base_record({ id: generate_uuid() }),
        ...input,
        assigned_by: actor.person_id,
        is_active: true,
      } as RoleAssignment & Record<string, unknown>;
      role_assignment_repository.insert(assignment);
      const role = role_repository.find_by_id(input.role_id);
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'assign_role',
        resource_type: 'role_assignment', resource_id: assignment.id,
        resource_label: `${role?.name ?? 'Role'} · ${input.scope_level}`,
        scope_level: input.scope_level, scope_id: input.scope_id,
        summary: `Assigned ${role?.name ?? 'role'}`,
      });
      return assignment as RoleAssignment;
    }, { is_mutation: true });
  },

  _reference: () => generate_reference('MEM'),
  _code: (n: number) => generate_business_code('MEM', n),
};
