import { STORAGE_KEYS } from '@/config/constants';
import type {
  Organization,
  Company,
  Branch,
  Department,
  Person,
  UserAccount,
  Membership,
  Invitation,
  Role,
  RoleAssignment,
  PermissionGroup,
  Package,
  Subscription,
  License,
  Tenant,
  AuditEvent,
  Notification,
} from '@/types';
import * as seed from './seed';

// The mock persistence root. Each key is a "table". Only repositories touch it.
export interface MockDatabase {
  organizations: Organization[];
  companies: Company[];
  branches: Branch[];
  departments: Department[];
  people: Person[];
  user_accounts: UserAccount[];
  memberships: Membership[];
  invitations: Invitation[];
  roles: Role[];
  role_assignments: RoleAssignment[];
  permission_groups: PermissionGroup[];
  packages: Package[];
  subscriptions: Subscription[];
  licenses: License[];
  tenants: Tenant[];
  audit_events: AuditEvent[];
  notifications: Notification[];
}

export function build_seed_db(): MockDatabase {
  return {
    organizations: structuredClone([seed.SEED_ORGANIZATION]),
    companies: structuredClone(seed.SEED_COMPANIES),
    branches: structuredClone(seed.SEED_BRANCHES),
    departments: structuredClone(seed.SEED_DEPARTMENTS),
    people: structuredClone(seed.SEED_PEOPLE),
    user_accounts: structuredClone(seed.SEED_ACCOUNTS),
    memberships: structuredClone(seed.SEED_MEMBERSHIPS),
    invitations: [],
    roles: structuredClone(seed.SEED_ROLES),
    role_assignments: structuredClone(seed.SEED_ROLE_ASSIGNMENTS),
    permission_groups: structuredClone(seed.SEED_PERMISSION_GROUPS),
    packages: structuredClone(seed.SEED_PACKAGES),
    subscriptions: structuredClone([seed.SEED_SUBSCRIPTION]),
    licenses: structuredClone(seed.SEED_LICENSES),
    tenants: structuredClone(seed.SEED_TENANTS),
    audit_events: structuredClone(seed.SEED_AUDIT_EVENTS),
    notifications: structuredClone(seed.SEED_NOTIFICATIONS),
  };
}

let DB: MockDatabase | null = null;

function load_db(): MockDatabase {
  if (DB) return DB;
  if (typeof window === 'undefined') {
    DB = build_seed_db();
    return DB;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.mock_db);
    DB = raw ? (JSON.parse(raw) as MockDatabase) : build_seed_db();
  } catch {
    DB = build_seed_db();
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.mock_db)) persist();
  return DB;
}

function persist() {
  if (typeof window === 'undefined' || !DB) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.mock_db, JSON.stringify(DB));
  } catch {
    /* storage quota / unavailable */
  }
}

// Read a table (returns a live reference; clone before mutating externally).
export function table<K extends keyof MockDatabase>(key: K): MockDatabase[K] {
  return load_db()[key];
}

// Replace a table's contents and persist.
export function set_table<K extends keyof MockDatabase>(key: K, rows: MockDatabase[K]): void {
  const db = load_db();
  db[key] = rows;
  persist();
}

// Persist after an in-place mutation of a table reference.
export function commit(): void {
  persist();
}

export function reset_db(): MockDatabase {
  DB = build_seed_db();
  persist();
  return DB;
}
