import type { BaseRecord, UuidLike } from './common';
import type { HierarchyLevel } from './enterprise';

// ============================================================
// Identity model — the "golden rule": Person, User Account, Membership,
// Role, Role Assignment and Permission are separate concepts.
// A Person NEVER holds employment fields (salary/department/manager).
// ============================================================

export type PersonType =
  | 'employee'
  | 'customer_contact'
  | 'supplier_contact'
  | 'partner_contact'
  | 'consultant'
  | 'contractor'
  | 'auditor'
  | 'external_user'
  | 'emergency_contact';

export interface ContactMethod {
  id: UuidLike;
  kind: 'email' | 'mobile' | 'phone' | 'fax';
  value: string;
  is_primary: boolean;
  is_verified: boolean;
  label: string | null;
}

export interface Person extends BaseRecord {
  code: string; // e.g. PER-0001
  person_type: PersonType;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  display_name: string;
  preferred_language: string;
  country: string | null;
  city: string | null;
  avatar_url: string | null;
  contact_methods: ContactMethod[];
  // Placeholders only — real identification lives in a future module.
  has_identification_on_file: boolean;
}

export interface UserAccount extends BaseRecord {
  person_id: UuidLike;
  username: string | null;
  email: string;
  is_email_verified: boolean;
  account_status: 'invited' | 'active' | 'suspended' | 'locked' | 'pending_verification';
  auth_provider: 'email' | 'google' | 'apple' | 'facebook' | 'sso';
  last_login_at: string | null;
  mfa_enabled: boolean;
}

// Relationship between a person and an organization (and optionally a company).
export interface Membership extends BaseRecord {
  code: string;
  person_id: UuidLike;
  organization_id: UuidLike;
  company_id: UuidLike | null;
  membership_type: 'internal' | 'external' | 'guest';
  is_primary: boolean;
  joined_at: string;
}

export interface Invitation extends BaseRecord {
  email: string;
  organization_id: UuidLike;
  scope_level: HierarchyLevel;
  scope_id: UuidLike;
  role_id: UuidLike;
  invited_by: UuidLike;
  invitation_status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expires_at: string;
}

export type PermissionAction =
  | 'view'
  | 'create'
  | 'update'
  | 'archive'
  | 'restore'
  | 'approve'
  | 'reject'
  | 'assign'
  | 'share'
  | 'import'
  | 'export'
  | 'configure'
  | 'manage_access'
  | 'view_audit';

// Permission key format: module.resource.action e.g. enterprise.companies.view
export interface Permission {
  key: string;
  module: string;
  resource: string;
  action: PermissionAction;
  description: string;
  is_sensitive: boolean;
}

export interface PermissionGroup extends BaseRecord {
  code: string;
  name: string;
  description: string;
  permission_keys: string[];
  is_system: boolean;
}

export interface Role extends BaseRecord {
  code: string;
  name: string;
  description: string;
  scope_level: HierarchyLevel;
  permission_keys: string[];
  is_system: boolean; // system roles cannot be deleted
  is_custom: boolean;
  member_count: number;
}

// What a member may do in a particular scope.
export interface RoleAssignment extends BaseRecord {
  person_id: UuidLike;
  membership_id: UuidLike;
  role_id: UuidLike;
  scope_level: HierarchyLevel;
  scope_id: UuidLike;
  assigned_by: UuidLike;
  is_active: boolean;
}

// Denormalised view used by directory/profile screens.
export interface PersonWithAccess extends Person {
  account: UserAccount | null;
  memberships: Membership[];
  role_assignments: RoleAssignment[];
}
