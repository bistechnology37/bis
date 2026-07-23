import type { ListQuery, Paginated, Permission, PermissionGroup } from '@/types';
import { ALL_PERMISSIONS } from '@/permissions/catalog';
import { permission_group_repository } from '@/repositories';
import { mock_read } from './mock_call';

export const permission_service = {
  async all_permissions(): Promise<Permission[]> {
    return mock_read(() => ALL_PERMISSIONS);
  },
  async permissions_by_module(): Promise<Record<string, Permission[]>> {
    return mock_read(() => {
      const grouped: Record<string, Permission[]> = {};
      for (const p of ALL_PERMISSIONS) {
        (grouped[p.module] ??= []).push(p);
      }
      return grouped;
    });
  },
  async list_groups(query: ListQuery = {}): Promise<Paginated<PermissionGroup>> {
    return mock_read(() => permission_group_repository.list({ status: 'all', ...query }));
  },
  async get_group(id: string): Promise<PermissionGroup | null> {
    return mock_read(() => permission_group_repository.find_by_id(id) ?? null);
  },
};
