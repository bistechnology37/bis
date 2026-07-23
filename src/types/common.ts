// ============================================================
// Common domain primitives shared by every mock model.
// ============================================================

// ISO-8601 timestamp string (mock layer keeps everything serialisable).
export type IsoTimestamp = string;

export type UuidLike = string;

// Every persisted public record carries this envelope. Mirrors the backend
// audit/versioning expectations (created/updated/version/soft-delete).
export interface BaseRecord {
  id: UuidLike;
  status: RecordStatus;
  created_at: IsoTimestamp;
  updated_at: IsoTimestamp;
  version: number;
  created_by: UuidLike | null;
  updated_by: UuidLike | null;
  archived_at: IsoTimestamp | null;
}

export type RecordStatus = 'draft' | 'active' | 'archived' | 'suspended' | 'locked';

export const RECORD_STATUSES: RecordStatus[] = [
  'draft',
  'active',
  'archived',
  'suspended',
  'locked',
];

// ---------- Service result contract ----------
// Mock services never throw for expected outcomes; they return Result so
// callers handle typed error codes. Unexpected faults reject the promise.
export type Result<T, E extends ServiceError = ServiceError> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export interface ServiceError {
  code: ServiceErrorCode;
  message: string;
  // Field-level validation issues keyed by form field name.
  field_errors?: Record<string, string>;
  details?: Record<string, unknown>;
}

export type ServiceErrorCode =
  | 'validation_failed'
  | 'not_found'
  | 'conflict'
  | 'already_exists'
  | 'unauthorized'
  | 'forbidden'
  | 'rate_limited'
  | 'expired'
  | 'already_used'
  | 'wrong_account'
  | 'payment_declined'
  | 'payment_pending'
  | 'payment_unknown'
  | 'payment_cancelled'
  | 'network_error'
  | 'provisioning_failed'
  | 'offline'
  | 'dependency_exists'
  | 'unknown';

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function fail<E extends ServiceError = ServiceError>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function service_error(
  code: ServiceErrorCode,
  message: string,
  extra?: Partial<ServiceError>,
): ServiceError {
  return { code, message, ...extra };
}

// Standard list envelope for paginated mock endpoints.
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ListQuery {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  status?: RecordStatus | 'all';
  // Arbitrary scoped filters (e.g. company_id) resolved per repository.
  filters?: Record<string, string | undefined>;
}
