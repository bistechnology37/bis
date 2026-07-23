import type { Package } from '@/types';
import { package_repository } from '@/repositories';
import { mock_read } from './mock_call';

export const package_service = {
  async list(): Promise<Package[]> {
    return mock_read(() =>
      package_repository.find_where((p) => p.package_status !== 'hidden'),
    );
  },
  async get(id: string): Promise<Package | null> {
    return mock_read(() => package_repository.find_by_id(id) ?? null);
  },
  async recommended(): Promise<Package | null> {
    return mock_read(() => package_repository.find_where((p) => p.is_recommended)[0] ?? null);
  },
};
