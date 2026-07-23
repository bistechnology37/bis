import type { Department, ListQuery, Paginated, Result } from '@/types';
import { fail, service_error } from '@/types';
import { department_repository, branch_repository } from '@/repositories';
import { base_record } from '@/mock/factories';
import { generate_business_code, generate_uuid } from '@/lib/ids';
import { mock_call, mock_read } from './mock_call';
import { record_audit } from './audit_service';

export interface DepartmentInput {
  branch_id: string;
  name: string;
  department_type: string;
  cost_center?: string | null;
  parent_department_id?: string | null;
  head_person_id?: string | null;
}

export const department_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Department>> {
    return mock_read(() => department_repository.list(query));
  },
  async get(id: string): Promise<Department | null> {
    return mock_read(() => department_repository.find_by_id(id) ?? null);
  },
  async count_active(): Promise<number> {
    return mock_read(() => department_repository.find_where((d) => d.status === 'active').length);
  },
  async create(input: DepartmentInput, actor: { person_id: string; name: string }): Promise<Result<Department>> {
    const branch = branch_repository.find_by_id(input.branch_id);
    if (!branch || branch.status !== 'active') {
      return fail(service_error('validation_failed', 'Select a valid, active parent branch.', { field_errors: { branch_id: 'Invalid branch' } }));
    }
    return mock_call(() => {
      const count = department_repository.find_all().length + 1;
      const department: Department & Record<string, unknown> = {
        ...base_record({ id: generate_uuid(), created_by: actor.person_id }),
        code: generate_business_code('DEP', count),
        cost_center: input.cost_center ?? null,
        parent_department_id: input.parent_department_id ?? null,
        head_person_id: input.head_person_id ?? null,
        ...input,
      } as Department & Record<string, unknown>;
      department_repository.insert(department);
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'create',
        resource_type: 'department', resource_id: department.id, resource_label: department.name,
        scope_level: 'branch', scope_id: input.branch_id, summary: `Created department ${department.name}`,
      });
      return department as Department;
    }, { is_mutation: true });
  },
  async update(id: string, patch: Partial<DepartmentInput>, actor: { person_id: string; name: string }): Promise<Result<Department>> {
    return mock_call(() => {
      const updated = department_repository.update(id, patch as Partial<Department & Record<string, unknown>>);
      if (!updated) throw new Error('Department not found');
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'update',
        resource_type: 'department', resource_id: id, resource_label: updated.name,
        scope_level: 'department', scope_id: id, summary: `Updated department ${updated.name}`,
      });
      return updated as Department;
    }, { is_mutation: true });
  },
  async archive(id: string, actor: { person_id: string; name: string }): Promise<Result<Department>> {
    return mock_call(() => {
      const archived = department_repository.archive(id);
      if (!archived) throw new Error('Department not found');
      record_audit({
        actor_person_id: actor.person_id, actor_name: actor.name, action: 'archive',
        resource_type: 'department', resource_id: id, resource_label: archived.name,
        scope_level: 'department', scope_id: id, summary: `Archived department ${archived.name}`,
      });
      return archived as Department;
    }, { is_mutation: true });
  },
  async restore(id: string): Promise<Result<Department>> {
    return mock_call(() => {
      const r = department_repository.restore(id);
      if (!r) throw new Error('Department not found');
      return r as Department;
    }, { is_mutation: true });
  },
};
