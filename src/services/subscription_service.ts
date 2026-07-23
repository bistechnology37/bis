import type { License, ListQuery, Paginated, Quota, Result, Subscription } from '@/types';
import {
  subscription_repository,
  license_repository,
  package_repository,
} from '@/repositories';
import { SEED_QUOTAS } from '@/mock/seed';
import { mock_call, mock_read } from './mock_call';

export const subscription_service = {
  async current(): Promise<Subscription> {
    return mock_read(() => subscription_repository.find_all()[0]);
  },
  async current_package() {
    return mock_read(() => {
      const sub = subscription_repository.find_all()[0];
      return package_repository.find_by_id(sub.package_id) ?? null;
    });
  },
  async list_licenses(query: ListQuery = {}): Promise<Paginated<License>> {
    return mock_read(() => license_repository.list({ status: 'all', page_size: 10, ...query }));
  },
  async license_summary(): Promise<{ total: number; assigned: number; available: number }> {
    return mock_read(() => {
      const all = license_repository.find_all();
      const assigned = all.filter((l) => l.license_status === 'assigned').length;
      return { total: all.length, assigned, available: all.length - assigned };
    });
  },
  async quotas(): Promise<Quota[]> {
    return mock_read(() => SEED_QUOTAS);
  },
  async assign_license(license_id: string, person_id: string): Promise<Result<License>> {
    return mock_call(() => {
      const updated = license_repository.update(license_id, {
        assigned_person_id: person_id,
        assigned_at: new Date().toISOString(),
        license_status: 'assigned',
      } as Partial<License & Record<string, unknown>>);
      if (!updated) throw new Error('License not found');
      return updated as License;
    }, { is_mutation: true });
  },
};
