import type { ListQuery, Paginated, Tenant, AuditEvent, Subscription, License } from '@/types';
import {
  tenant_repository,
  audit_repository,
  subscription_repository,
  license_repository,
} from '@/repositories';
import { mock_read } from './mock_call';

// Platform-administration reads. Platform admins see tenant + subscription
// summaries but NOT tenant operational records — controlled support access is
// requested explicitly (simulated in the UI), never granted implicitly.
export const platform_service = {
  async list_tenants(query: ListQuery = {}): Promise<Paginated<Tenant>> {
    return mock_read(() => tenant_repository.list({ status: 'all', page_size: 10, ...query }));
  },
  async get_tenant(id: string): Promise<Tenant | null> {
    return mock_read(() => tenant_repository.find_by_id(id) ?? null);
  },
  async tenant_summary(): Promise<{ total: number; active: number; provisioning: number; seats: number }> {
    return mock_read(() => {
      const all = tenant_repository.find_all();
      return {
        total: all.length,
        active: all.filter((t) => t.tenant_status === 'active').length,
        provisioning: all.filter((t) => t.tenant_status === 'provisioning').length,
        seats: all.reduce((sum, t) => sum + t.seats_used, 0),
      };
    });
  },
  async list_subscriptions(): Promise<Subscription[]> {
    return mock_read(() => subscription_repository.find_all());
  },
  async license_overview(): Promise<{ total: number; assigned: number }> {
    return mock_read(() => {
      const all: License[] = license_repository.find_all();
      return { total: all.length, assigned: all.filter((l) => l.license_status === 'assigned').length };
    });
  },
  async platform_audit(query: ListQuery = {}): Promise<Paginated<AuditEvent>> {
    return mock_read(() =>
      audit_repository.list({ sort_by: 'occurred_at', sort_dir: 'desc', page_size: 15, ...query }),
    );
  },
};
