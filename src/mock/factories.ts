import type { BaseRecord, RecordStatus } from '@/types';
import { generate_uuid } from '@/lib/ids';

// Fixed seed epoch keeps demo timestamps stable and deterministic.
export const SEED_NOW = '2026-07-20T09:00:00.000Z';

export function iso_days_ago(days: number, from: string = SEED_NOW): string {
  return new Date(new Date(from).getTime() - days * 86400000).toISOString();
}

export function iso_days_ahead(days: number, from: string = SEED_NOW): string {
  return new Date(new Date(from).getTime() + days * 86400000).toISOString();
}

// Build the BaseRecord envelope shared by every persisted model.
export function base_record(
  overrides: Partial<BaseRecord> & { id?: string } = {},
): BaseRecord {
  const created = overrides.created_at ?? SEED_NOW;
  return {
    id: overrides.id ?? generate_uuid(),
    status: overrides.status ?? ('active' as RecordStatus),
    created_at: created,
    updated_at: overrides.updated_at ?? created,
    version: overrides.version ?? 1,
    created_by: overrides.created_by ?? null,
    updated_by: overrides.updated_by ?? null,
    archived_at: overrides.archived_at ?? null,
  };
}
