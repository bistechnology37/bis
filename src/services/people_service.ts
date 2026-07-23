import type { ListQuery, Paginated, Person, PersonWithAccess, Result } from '@/types';
import {
  person_repository,
  account_repository,
  membership_repository,
  role_assignment_repository,
} from '@/repositories';
import { mock_call, mock_read } from './mock_call';

export const people_service = {
  async list(query: ListQuery = {}): Promise<Paginated<Person>> {
    return mock_read(() => person_repository.list({ page_size: 10, ...query }));
  },

  async get(id: string): Promise<Person | null> {
    return mock_read(() => person_repository.find_by_id(id) ?? null);
  },

  // Denormalised profile with account, memberships and role assignments.
  async get_with_access(id: string): Promise<PersonWithAccess | null> {
    return mock_read(() => {
      const person = person_repository.find_by_id(id);
      if (!person) return null;
      return {
        ...person,
        account: account_repository.find_where((a) => a.person_id === id)[0] ?? null,
        memberships: membership_repository.find_where((m) => m.person_id === id),
        role_assignments: role_assignment_repository.find_where((r) => r.person_id === id),
      };
    });
  },

  async count_active(): Promise<number> {
    return mock_read(() => account_repository.find_where((a) => a.account_status === 'active').length);
  },

  async update(id: string, patch: Partial<Person>): Promise<Result<Person>> {
    return mock_call(() => {
      const updated = person_repository.update(id, patch as Partial<Person & Record<string, unknown>>);
      if (!updated) throw new Error('Person not found');
      return updated as Person;
    }, { is_mutation: true });
  },
};
