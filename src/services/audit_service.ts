import type { AuditEvent, HierarchyLevel, ListQuery, Paginated, PermissionAction } from '@/types';
import { audit_repository } from '@/repositories';
import { base_record } from '@/mock/factories';
import { generate_reference } from '@/lib/ids';
import { mock_read } from './mock_call';

// Append-only audit trail. Every mutating service records an event here so the
// audit + activity views reflect real actions taken during the demo.
export function record_audit(input: {
  actor_person_id: string | null;
  actor_name: string;
  action: PermissionAction | 'login' | 'logout' | 'invite' | 'assign_role';
  resource_type: string;
  resource_id: string;
  resource_label: string;
  scope_level: HierarchyLevel;
  scope_id: string;
  summary: string;
}): AuditEvent {
  const event: AuditEvent & Record<string, unknown> = {
    ...base_record(),
    reference: generate_reference('AUD'),
    occurred_at: new Date().toISOString(),
    ...input,
  } as AuditEvent & Record<string, unknown>;
  audit_repository.insert(event);
  return event;
}

export const audit_service = {
  async list(query: ListQuery = {}): Promise<Paginated<AuditEvent>> {
    return mock_read(() =>
      audit_repository.list({ sort_by: 'occurred_at', sort_dir: 'desc', page_size: 20, ...query }),
    );
  },
  async recent(limit = 6): Promise<AuditEvent[]> {
    return mock_read(() =>
      [...audit_repository.find_all()]
        .sort((a, b) => (a.occurred_at < b.occurred_at ? 1 : -1))
        .slice(0, limit),
    );
  },
  async for_resource(resource_id: string): Promise<AuditEvent[]> {
    return mock_read(() =>
      audit_repository
        .find_where((e) => e.resource_id === resource_id)
        .sort((a, b) => (a.occurred_at < b.occurred_at ? 1 : -1)),
    );
  },
};
