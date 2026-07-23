import { BaseRepository } from './base_repository';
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

// Singleton repositories — the only façade over the mock DB.
export const organization_repository = new BaseRepository<Organization & Record<string, unknown>>('organizations', ['name', 'code', 'legal_name']);
export const company_repository = new BaseRepository<Company & Record<string, unknown>>('companies', ['display_name', 'legal_name', 'code']);
export const branch_repository = new BaseRepository<Branch & Record<string, unknown>>('branches', ['name', 'code']);
export const department_repository = new BaseRepository<Department & Record<string, unknown>>('departments', ['name', 'code', 'cost_center']);
export const person_repository = new BaseRepository<Person & Record<string, unknown>>('people', ['display_name', 'first_name', 'last_name', 'code']);
export const account_repository = new BaseRepository<UserAccount & Record<string, unknown>>('user_accounts', ['email', 'username']);
export const membership_repository = new BaseRepository<Membership & Record<string, unknown>>('memberships', ['code']);
export const invitation_repository = new BaseRepository<Invitation & Record<string, unknown>>('invitations', ['email']);
export const role_repository = new BaseRepository<Role & Record<string, unknown>>('roles', ['name', 'code']);
export const role_assignment_repository = new BaseRepository<RoleAssignment & Record<string, unknown>>('role_assignments', []);
export const permission_group_repository = new BaseRepository<PermissionGroup & Record<string, unknown>>('permission_groups', ['name', 'code']);
export const package_repository = new BaseRepository<Package & Record<string, unknown>>('packages', ['name', 'code']);
export const subscription_repository = new BaseRepository<Subscription & Record<string, unknown>>('subscriptions', ['code']);
export const license_repository = new BaseRepository<License & Record<string, unknown>>('licenses', ['code']);
export const tenant_repository = new BaseRepository<Tenant & Record<string, unknown>>('tenants', ['organization_name', 'code']);
export const audit_repository = new BaseRepository<AuditEvent & Record<string, unknown>>('audit_events', ['summary', 'actor_name', 'resource_label']);
export const notification_repository = new BaseRepository<Notification & Record<string, unknown>>('notifications', ['title', 'body']);
