import type { Branch, ListQuery, Paginated, PostalAddress, Result } from '@/types';
import { fail, service_error } from '@/types';
import { branch_repository, department_repository, company_repository } from '@/repositories';
import { base_record } from '@/mock/factories';
import { generate_business_code, generate_uuid } from '@/lib/ids';
import { mock_call, mock_read } from './mock_call';
import { record_audit } from './audit_service';

export interface BranchInput {
  company_id: string;
  name: string;
  branch_type: string;
  is_head_office: boolean;
  business_email?: string | null;
  business_phone?: string | null;
  address: PostalAddress;
  timezone: string;
}

export const branch_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Branch>> {
    return mock_read(() => branch_repository.list(query));
  },
  async get(id: string): Promise<Branch | null> {
    return mock_read(() => branch_repository.find_by_id(id) ?? null);
  },
  async count_active(): Promise<number> {
    return mock_read(() => branch_repository.find_where((b) => b.status === 'active').length);
  },
  async create(input: BranchInput, actor: { person_id: string; name: string }): Promise<Result<Branch>> {
    // Invalid-parent guard: the company must exist and be active.
    const company = company_repository.find_by_id(input.company_id);
    if (!company || company.status !== 'active') {
      return fail(service_error('validation_failed', 'Select a valid, active parent company.', { field_errors: { company_id: 'Invalid company' } }));
    }
    return mock_call(
      () => {
        const count = branch_repository.find_all().length + 1;
        const branch: Branch & Record<string, unknown> = {
          ...base_record({ id: generate_uuid(), created_by: actor.person_id }),
          code: generate_business_code('BR', count),
          ...input,
          business_email: input.business_email ?? null,
          business_phone: input.business_phone ?? null,
        } as Branch & Record<string, unknown>;
        branch_repository.insert(branch);
        record_audit({
          actor_person_id: actor.person_id, actor_name: actor.name, action: 'create',
          resource_type: 'branch', resource_id: branch.id, resource_label: branch.name,
          scope_level: 'company', scope_id: input.company_id, summary: `Created branch ${branch.name}`,
        });
        return branch as Branch;
      },
      { is_mutation: true },
    );
  },
  async update(id: string, patch: Partial<BranchInput>, actor: { person_id: string; name: string }): Promise<Result<Branch>> {
    return mock_call(() => {
      const updated = branch_repository.update(id, patch as Partial<Branch & Record<string, unknown>>);
      if (!updated) throw new Error('Branch not found');
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'update',
        resource_type: 'branch', resource_id: id, resource_label: updated.name,
        scope_level: 'branch', scope_id: id, summary: `Updated branch ${updated.name}`,
      });
      return updated as Branch;
    }, { is_mutation: true });
  },
  async archive(id: string, actor: { person_id: string; name: string }): Promise<Result<Branch>> {
    const active_departments = department_repository.find_where((d) => d.branch_id === id && d.status === 'active');
    if (active_departments.length > 0) {
      return fail(service_error('dependency_exists', `This branch has ${active_departments.length} active department(s). Archive them first.`));
    }
    return mock_call(() => {
      const archived = branch_repository.archive(id);
      if (!archived) throw new Error('Branch not found');
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'archive',
        resource_type: 'branch', resource_id: id, resource_label: archived.name,
        scope_level: 'branch', scope_id: id, summary: `Archived branch ${archived.name}`,
      });
      return archived as Branch;
    }, { is_mutation: true });
  },
  async restore(id: string): Promise<Result<Branch>> {
    return mock_call(() => {
      const r = branch_repository.restore(id);
      if (!r) throw new Error('Branch not found');
      return r as Branch;
    }, { is_mutation: true });
  },
  active_department_count(branch_id: string): number {
    return department_repository.find_where((d) => d.branch_id === branch_id && d.status === 'active').length;
  },
};
