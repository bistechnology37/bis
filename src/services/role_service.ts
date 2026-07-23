import type { ListQuery, Paginated, Role, RoleAssignment } from '@/types';
import { role_repository, role_assignment_repository } from '@/repositories';
import { mock_read } from './mock_call';

export const role_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Role>> {
    return mock_read(() => role_repository.list({ status: 'all', page_size: 20, ...query }));
  },
  async get(id: string): Promise<Role | null> {
    return mock_read(() => role_repository.find_by_id(id) ?? null);
  },
  async assignments_for_role(role_id: string): Promise<RoleAssignment[]> {
    return mock_read(() => role_assignment_repository.find_where((a) => a.role_id === role_id));
  },
  async assignments_for_person(person_id: string): Promise<RoleAssignment[]> {
    return mock_read(() => role_assignment_repository.find_where((a) => a.person_id === person_id));
  },
};
