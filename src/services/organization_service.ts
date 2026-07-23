import type { Organization, Result } from '@/types';
import { organization_repository } from '@/repositories';
import { mock_call, mock_read } from './mock_call';
import { record_audit } from './audit_service';

export const organization_service = {
  async current(): Promise<Organization> {
    return mock_read(() => organization_repository.find_all()[0]);
  },
  async get(id: string): Promise<Organization | null> {
    return mock_read(() => organization_repository.find_by_id(id) ?? null);
  },
  async update(
    id: string,
    patch: Partial<Organization>,
    actor: { person_id: string; name: string },
  ): Promise<Result<Organization>> {
    return mock_call(() => {
      const updated = organization_repository.update(id, patch as Partial<Organization & Record<string, unknown>>);
      if (!updated) throw new Error('Organization not found');
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'update',
        resource_type: 'organization', resource_id: id, resource_label: updated.name,
        scope_level: 'organization', scope_id: id, summary: `Updated organization ${updated.name}`,
      });
      return updated as Organization;
    }, { is_mutation: true });
  },
};
