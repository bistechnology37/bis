import type {
  Organization,
  Company,
  Branch,
  Department,
  Person,
  UserAccount,
  Membership,
  Role,
  RoleAssignment,
  PermissionGroup,
  Package,
  Subscription,
  License,
  Quota,
  Tenant,
  AuditEvent,
  Notification,
  RegionalSettings,
} from '@/types';
import { base_record, iso_days_ago, iso_days_ahead, SEED_NOW } from './factories';
import { ALL_PERMISSION_KEYS, get_role_permissions } from '@/permissions/catalog';

// Stable IDs so relationships resolve deterministically across the demo.
export const IDS = {
  org: 'org-mmc-0001',
  company: {
    uae: 'cmp-uae-0001',
    ksa: 'cmp-ksa-0002',
    qat: 'cmp-qat-0003',
    omn: 'cmp-omn-0004',
  },
  branch: {
    dubai: 'br-dubai-0001',
    abudhabi: 'br-auh-0002',
    riyadh: 'br-ryd-0003',
    doha: 'br-doh-0004',
    muscat: 'br-msc-0005',
  },
  dept: {
    finance: 'dep-fin-0001',
    hr: 'dep-hr-0002',
    ops: 'dep-ops-0003',
    proc: 'dep-proc-0004',
    it: 'dep-it-0005',
  },
  person: {
    sara: 'per-sara-0001',
    ahmed: 'per-ahmed-0002',
    aisha: 'per-aisha-0003',
    omar: 'per-omar-0004',
    priya: 'per-priya-0005',
    daniel: 'per-daniel-0006',
    faisal: 'per-faisal-0007',
  },
  pkg: { starter: 'pkg-starter', growth: 'pkg-growth', enterprise: 'pkg-enterprise' },
  subscription: 'sub-mmc-0001',
} as const;

const UAE_REGIONAL: RegionalSettings = {
  currency: 'AED',
  timezone: 'Asia/Dubai',
  default_language: 'en',
  ui_direction: 'ltr',
  date_format: 'dd/MM/yyyy',
  time_format: '12h',
  first_day_of_week: 'sunday',
  decimal_precision: 2,
  decimal_separator: '.',
  thousands_separator: ',',
  fiscal_year_start_month: 1,
  fiscal_periods: 12,
};

const KSA_REGIONAL: RegionalSettings = { ...UAE_REGIONAL, currency: 'SAR', timezone: 'Asia/Riyadh' };
const QAT_REGIONAL: RegionalSettings = { ...UAE_REGIONAL, currency: 'QAR', timezone: 'Asia/Qatar' };
const OMN_REGIONAL: RegionalSettings = {
  ...UAE_REGIONAL,
  currency: 'OMR',
  timezone: 'Asia/Muscat',
  decimal_precision: 3,
};

// ---------- Organization ----------
export const SEED_ORGANIZATION: Organization = {
  ...base_record({ id: IDS.org, created_at: iso_days_ago(420) }),
  code: 'ORG-MMC',
  name: 'MMC Group',
  legal_name: 'MMC Holding Group',
  organization_type: 'Holding Group',
  industry: 'Construction & Engineering',
  country: 'AE',
  website: 'https://mmc-group.example',
  tax_number: '100234567800003',
  registration_number: 'CN-1029384',
  logo_url: null,
  regional: UAE_REGIONAL,
};

// ---------- Companies ----------
function make_company(
  id: string,
  code: string,
  legal_name: string,
  display_name: string,
  country: string,
  regional: RegionalSettings,
  created_offset: number,
): Company {
  return {
    ...base_record({ id, created_at: iso_days_ago(created_offset), created_by: IDS.person.ahmed }),
    code,
    organization_id: IDS.org,
    legal_name,
    display_name,
    company_type: 'Limited Liability Company',
    country,
    registration_number: `RC-${code}`,
    tax_number: `1002${code.replace(/\D/g, '')}00003`,
    website: 'https://mmc-group.example',
    logo_url: null,
    business_email: `info@${display_name.toLowerCase().replace(/[^a-z]/g, '')}.example`,
    business_phone: '+971 4 000 0000',
    address: {
      line1: 'Business Bay',
      line2: null,
      city: 'Dubai',
      state: 'Dubai',
      postal_code: '00000',
      country,
    },
    regional,
    inherited_fields: ['organization_type', 'industry'],
  };
}

export const SEED_COMPANIES: Company[] = [
  make_company(IDS.company.uae, 'CMP-0001', 'MMC UAE LLC', 'MMC UAE', 'AE', UAE_REGIONAL, 400),
  make_company(IDS.company.ksa, 'CMP-0002', 'MMC Saudi LLC', 'MMC Saudi', 'SA', KSA_REGIONAL, 360),
  make_company(IDS.company.qat, 'CMP-0003', 'MMC Qatar LLC', 'MMC Qatar', 'QA', QAT_REGIONAL, 300),
  make_company(IDS.company.omn, 'CMP-0004', 'MMC Oman LLC', 'MMC Oman', 'OM', OMN_REGIONAL, 210),
];

// ---------- Branches ----------
function make_branch(
  id: string,
  code: string,
  company_id: string,
  name: string,
  is_head_office: boolean,
  city: string,
  country: string,
  timezone: string,
): Branch {
  return {
    ...base_record({ id, created_at: iso_days_ago(350) }),
    code,
    company_id,
    name,
    branch_type: is_head_office ? 'Head Office' : 'Regional Office',
    is_head_office,
    business_email: null,
    business_phone: '+971 4 000 0000',
    address: { line1: `${city} District`, line2: null, city, state: city, postal_code: '00000', country },
    timezone,
  };
}

export const SEED_BRANCHES: Branch[] = [
  make_branch(IDS.branch.dubai, 'BR-0001', IDS.company.uae, 'Dubai Main Branch', true, 'Dubai', 'AE', 'Asia/Dubai'),
  make_branch(IDS.branch.abudhabi, 'BR-0002', IDS.company.uae, 'Abu Dhabi Branch', false, 'Abu Dhabi', 'AE', 'Asia/Dubai'),
  make_branch(IDS.branch.riyadh, 'BR-0003', IDS.company.ksa, 'Riyadh Main Branch', true, 'Riyadh', 'SA', 'Asia/Riyadh'),
  make_branch(IDS.branch.doha, 'BR-0004', IDS.company.qat, 'Doha Branch', true, 'Doha', 'QA', 'Asia/Qatar'),
  make_branch(IDS.branch.muscat, 'BR-0005', IDS.company.omn, 'Muscat Branch', true, 'Muscat', 'OM', 'Asia/Muscat'),
];

// ---------- Departments (under Dubai Main Branch) ----------
function make_department(id: string, code: string, name: string, type: string, cost_center: string): Department {
  return {
    ...base_record({ id, created_at: iso_days_ago(340) }),
    code,
    branch_id: IDS.branch.dubai,
    name,
    department_type: type,
    cost_center,
    parent_department_id: null,
    head_person_id: null,
  };
}

export const SEED_DEPARTMENTS: Department[] = [
  make_department(IDS.dept.finance, 'DEP-0001', 'Finance', 'Finance', 'CC-100'),
  make_department(IDS.dept.hr, 'DEP-0002', 'Human Resources', 'Human Resources', 'CC-200'),
  make_department(IDS.dept.ops, 'DEP-0003', 'Operations', 'Operations', 'CC-300'),
  make_department(IDS.dept.proc, 'DEP-0004', 'Procurement', 'Procurement', 'CC-400'),
  make_department(IDS.dept.it, 'DEP-0005', 'Information Technology', 'Information Technology', 'CC-500'),
];

// ---------- People + accounts ----------
function make_person(
  id: string,
  code: string,
  first: string,
  last: string,
  type: Person['person_type'],
  email: string,
  country: string,
  city: string,
): Person {
  return {
    ...base_record({ id, created_at: iso_days_ago(300) }),
    code,
    person_type: type,
    first_name: first,
    middle_name: null,
    last_name: last,
    display_name: `${first} ${last}`,
    preferred_language: 'en',
    country,
    city,
    avatar_url: null,
    contact_methods: [
      { id: `${id}-cm1`, kind: 'email', value: email, is_primary: true, is_verified: true, label: 'Work' },
      { id: `${id}-cm2`, kind: 'mobile', value: '+971 50 000 0000', is_primary: true, is_verified: true, label: 'Mobile' },
    ],
    has_identification_on_file: type === 'employee',
  };
}

export const SEED_PEOPLE: Person[] = [
  make_person(IDS.person.sara, 'PER-0001', 'Sara', 'Malik', 'employee', 'sara.malik@bis.example', 'AE', 'Dubai'),
  make_person(IDS.person.ahmed, 'PER-0002', 'Ahmed', 'Hassan', 'employee', 'ahmed.hassan@mmc-group.example', 'AE', 'Dubai'),
  make_person(IDS.person.aisha, 'PER-0003', 'Aisha', 'Rahman', 'employee', 'aisha.rahman@mmc-group.example', 'AE', 'Dubai'),
  make_person(IDS.person.omar, 'PER-0004', 'Omar', 'Khan', 'employee', 'omar.khan@mmc-group.example', 'AE', 'Dubai'),
  make_person(IDS.person.priya, 'PER-0005', 'Priya', 'Sharma', 'employee', 'priya.sharma@mmc-group.example', 'IN', 'Dubai'),
  make_person(IDS.person.daniel, 'PER-0006', 'Daniel', 'Thomas', 'auditor', 'daniel.thomas@audit.example', 'GB', 'Dubai'),
  make_person(IDS.person.faisal, 'PER-0007', 'Faisal', 'Ali', 'supplier_contact', 'faisal.ali@supplier.example', 'AE', 'Sharjah'),
];

function make_account(person_id: string, email: string, is_platform = false): UserAccount {
  return {
    ...base_record({ id: `acc-${person_id}`, created_at: iso_days_ago(300) }),
    person_id,
    username: email.split('@')[0],
    email,
    is_email_verified: true,
    account_status: 'active',
    auth_provider: 'email',
    last_login_at: iso_days_ago(1),
    mfa_enabled: is_platform,
  };
}

export const SEED_ACCOUNTS: UserAccount[] = SEED_PEOPLE.map((p) =>
  make_account(p.id, p.contact_methods[0].value, p.id === IDS.person.sara),
);

// ---------- Roles ----------
const ROLE_DEFS: Array<{ code: string; name: string; scope: Role['scope_level']; custom: boolean; members: number }> = [
  { code: 'platform_administrator', name: 'Platform Administrator', scope: 'platform', custom: false, members: 1 },
  { code: 'organization_owner', name: 'Organization Owner', scope: 'organization', custom: false, members: 1 },
  { code: 'organization_administrator', name: 'Organization Administrator', scope: 'organization', custom: false, members: 0 },
  { code: 'company_manager', name: 'Company Manager', scope: 'company', custom: false, members: 2 },
  { code: 'branch_manager', name: 'Branch Manager', scope: 'branch', custom: false, members: 1 },
  { code: 'department_manager', name: 'Department Manager', scope: 'department', custom: false, members: 1 },
  { code: 'standard_member', name: 'Standard Member', scope: 'company', custom: false, members: 0 },
  { code: 'auditor', name: 'Auditor', scope: 'company', custom: false, members: 1 },
  { code: 'external_user', name: 'External User', scope: 'company', custom: false, members: 1 },
];

export const SEED_ROLES: Role[] = ROLE_DEFS.map((def, i) => ({
  ...base_record({ id: `role-${def.code}`, created_at: iso_days_ago(410) }),
  code: def.code,
  name: def.name,
  description: `${def.name} — default system role scoped at ${def.scope} level.`,
  scope_level: def.scope,
  permission_keys: get_role_permissions(def.code),
  is_system: true,
  is_custom: def.custom,
  member_count: def.members,
}));

// ---------- Role assignments ----------
function make_assignment(
  id: string,
  person_id: string,
  role_code: string,
  scope_level: RoleAssignment['scope_level'],
  scope_id: string,
): RoleAssignment {
  return {
    ...base_record({ id, created_at: iso_days_ago(290) }),
    person_id,
    membership_id: `mem-${person_id}`,
    role_id: `role-${role_code}`,
    scope_level,
    scope_id,
    assigned_by: IDS.person.ahmed,
    is_active: true,
  };
}

export const SEED_ROLE_ASSIGNMENTS: RoleAssignment[] = [
  make_assignment('ra-sara', IDS.person.sara, 'platform_administrator', 'platform', 'platform'),
  make_assignment('ra-ahmed-owner', IDS.person.ahmed, 'organization_owner', 'organization', IDS.org),
  make_assignment('ra-ahmed-cm', IDS.person.ahmed, 'company_manager', 'company', IDS.company.uae),
  make_assignment('ra-aisha', IDS.person.aisha, 'company_manager', 'company', IDS.company.uae),
  make_assignment('ra-omar', IDS.person.omar, 'branch_manager', 'branch', IDS.branch.dubai),
  make_assignment('ra-priya', IDS.person.priya, 'department_manager', 'department', IDS.dept.finance),
  make_assignment('ra-daniel', IDS.person.daniel, 'auditor', 'company', IDS.company.uae),
  make_assignment('ra-faisal', IDS.person.faisal, 'external_user', 'company', IDS.company.uae),
];

// ---------- Memberships ----------
export const SEED_MEMBERSHIPS: Membership[] = SEED_PEOPLE.map((p, i) => ({
  ...base_record({ id: `mem-${p.id}`, created_at: iso_days_ago(290) }),
  code: `MEM-${String(i + 1).padStart(4, '0')}`,
  person_id: p.id,
  organization_id: IDS.org,
  company_id: p.person_type === 'employee' ? IDS.company.uae : IDS.company.uae,
  membership_type: p.person_type === 'supplier_contact' ? 'external' : 'internal',
  is_primary: true,
  joined_at: iso_days_ago(290),
}));

// ---------- Permission groups ----------
export const SEED_PERMISSION_GROUPS: PermissionGroup[] = [
  {
    ...base_record({ id: 'pg-enterprise-readonly' }),
    code: 'PG-0001',
    name: 'Enterprise (read-only)',
    description: 'View organization, companies, branches and departments.',
    permission_keys: ALL_PERMISSION_KEYS.filter((k) => k.startsWith('enterprise.') && k.endsWith('.view')),
    is_system: true,
  },
  {
    ...base_record({ id: 'pg-access-management' }),
    code: 'PG-0002',
    name: 'Access management',
    description: 'Manage people, memberships, roles and invitations.',
    permission_keys: ALL_PERMISSION_KEYS.filter((k) => k.startsWith('access.')),
    is_system: true,
  },
  {
    ...base_record({ id: 'pg-audit' }),
    code: 'PG-0003',
    name: 'Audit & compliance',
    description: 'Read audit trails across the organization.',
    permission_keys: ['audit.events.view', 'audit.events.view_audit', 'audit.events.export'],
    is_system: true,
  },
];

// ---------- Packages (DEMONSTRATION pricing) ----------
function module_list(included: string[]): Package['modules'] {
  const ALL = [
    { key: 'enterprise', name: 'Enterprise management' },
    { key: 'access', name: 'People & access' },
    { key: 'subscription', name: 'Subscription & licenses' },
    { key: 'audit', name: 'Audit & compliance' },
    { key: 'reports', name: 'Reports & analytics' },
    { key: 'operations', name: 'Operations' },
    { key: 'workflow', name: 'Workflow automation' },
  ];
  return ALL.map((m) => ({
    key: m.key,
    name: m.name,
    is_included: included.includes(m.key),
    is_available_in_phase: ['enterprise', 'access', 'subscription', 'audit'].includes(m.key),
  }));
}

export const SEED_PACKAGES: Package[] = [
  {
    ...base_record({ id: IDS.pkg.starter }),
    code: 'PKG-STARTER',
    name: 'Starter',
    description: 'For a single company getting its structure and people in order.',
    monthly_price: 299,
    annual_price: 2990,
    currency: 'USD',
    is_recommended: false,
    is_contact_sales: false,
    included_user_licenses: 10,
    company_limit: 1,
    branch_limit: 3,
    storage_quota_gb: 20,
    modules: module_list(['enterprise', 'access']),
    support_level: 'standard',
    has_custom_roles: false,
    has_audit_features: false,
    package_status: 'available',
    is_demonstration_pricing: true,
  },
  {
    ...base_record({ id: IDS.pkg.growth }),
    code: 'PKG-GROWTH',
    name: 'Growth',
    description: 'For multi-company groups that need access control and audit.',
    monthly_price: 799,
    annual_price: 7990,
    currency: 'USD',
    is_recommended: true,
    is_contact_sales: false,
    included_user_licenses: 50,
    company_limit: 5,
    branch_limit: 20,
    storage_quota_gb: 200,
    modules: module_list(['enterprise', 'access', 'subscription', 'audit']),
    support_level: 'priority',
    has_custom_roles: true,
    has_audit_features: true,
    package_status: 'available',
    is_demonstration_pricing: true,
  },
  {
    ...base_record({ id: IDS.pkg.enterprise }),
    code: 'PKG-ENTERPRISE',
    name: 'Enterprise',
    description: 'For large groups needing scale, dedicated support and custom terms.',
    monthly_price: 0,
    annual_price: 0,
    currency: 'USD',
    is_recommended: false,
    is_contact_sales: true,
    included_user_licenses: 250,
    company_limit: 50,
    branch_limit: 200,
    storage_quota_gb: 2000,
    modules: module_list(['enterprise', 'access', 'subscription', 'audit', 'reports', 'operations', 'workflow']),
    support_level: 'dedicated',
    has_custom_roles: true,
    has_audit_features: true,
    package_status: 'available',
    is_demonstration_pricing: true,
  },
];

// ---------- Subscription + licenses + quotas ----------
export const SEED_SUBSCRIPTION: Subscription = {
  ...base_record({ id: IDS.subscription, created_at: iso_days_ago(400) }),
  code: 'SUB-0001',
  organization_id: IDS.org,
  package_id: IDS.pkg.growth,
  billing_cycle: 'annual',
  currency: 'USD',
  subscription_status: 'active',
  started_at: iso_days_ago(400),
  renews_at: iso_days_ahead(320),
  seats_purchased: 50,
  amount: 7990,
};

export const SEED_LICENSES: License[] = Array.from({ length: 50 }, (_, i) => {
  const assigned = i < SEED_PEOPLE.length;
  return {
    ...base_record({ id: `lic-${String(i + 1).padStart(4, '0')}` }),
    code: `LIC-${String(i + 1).padStart(4, '0')}`,
    subscription_id: IDS.subscription,
    license_type: i < 6 ? 'full' : i < 7 ? 'external' : 'full',
    assigned_person_id: assigned ? SEED_PEOPLE[i].id : null,
    assigned_at: assigned ? iso_days_ago(280) : null,
    license_status: assigned ? 'assigned' : 'available',
  } as License;
});

export const SEED_QUOTAS: Quota[] = [
  { key: 'companies', name: 'Companies', used: 4, limit: 5, unit: 'count' },
  { key: 'branches', name: 'Branches', used: 5, limit: 20, unit: 'count' },
  { key: 'user_licenses', name: 'User licenses', used: 7, limit: 50, unit: 'count' },
  { key: 'storage', name: 'Storage', used: 42, limit: 200, unit: 'gb' },
];

// ---------- Tenants (platform admin view) ----------
export const SEED_TENANTS: Tenant[] = [
  {
    ...base_record({ id: 'tenant-mmc', created_at: iso_days_ago(400) }),
    code: 'TEN-0001',
    organization_id: IDS.org,
    organization_name: 'MMC Group',
    package_name: 'Growth',
    tenant_status: 'active',
    region: 'Middle East',
    seats_used: 7,
    seats_total: 50,
    company_count: 4,
    activated_at: iso_days_ago(400),
  },
  {
    ...base_record({ id: 'tenant-northwind', created_at: iso_days_ago(120) }),
    code: 'TEN-0002',
    organization_id: 'org-northwind',
    organization_name: 'Northwind Traders',
    package_name: 'Starter',
    tenant_status: 'active',
    region: 'Europe',
    seats_used: 8,
    seats_total: 10,
    company_count: 1,
    activated_at: iso_days_ago(120),
  },
  {
    ...base_record({ id: 'tenant-zenith', created_at: iso_days_ago(9) }),
    code: 'TEN-0003',
    organization_id: 'org-zenith',
    organization_name: 'Zenith Industries',
    package_name: 'Enterprise',
    tenant_status: 'provisioning',
    region: 'Asia Pacific',
    seats_used: 0,
    seats_total: 250,
    company_count: 0,
    activated_at: null,
  },
];

// ---------- Audit events ----------
export const SEED_AUDIT_EVENTS: AuditEvent[] = [
  { ...base_record({ id: 'aud-1' }), reference: 'AUD-0001', actor_person_id: IDS.person.ahmed, actor_name: 'Ahmed Hassan', action: 'create', resource_type: 'company', resource_id: IDS.company.omn, resource_label: 'MMC Oman LLC', scope_level: 'organization', scope_id: IDS.org, summary: 'Created company MMC Oman LLC', occurred_at: iso_days_ago(2) },
  { ...base_record({ id: 'aud-2' }), reference: 'AUD-0002', actor_person_id: IDS.person.aisha, actor_name: 'Aisha Rahman', action: 'assign_role', resource_type: 'role_assignment', resource_id: 'ra-omar', resource_label: 'Branch Manager · Omar Khan', scope_level: 'company', scope_id: IDS.company.uae, summary: 'Assigned Branch Manager to Omar Khan', occurred_at: iso_days_ago(3) },
  { ...base_record({ id: 'aud-3' }), reference: 'AUD-0003', actor_person_id: IDS.person.ahmed, actor_name: 'Ahmed Hassan', action: 'invite', resource_type: 'invitation', resource_id: 'inv-1', resource_label: 'priya.sharma@mmc-group.example', scope_level: 'department', scope_id: IDS.dept.finance, summary: 'Invited Priya Sharma to Finance', occurred_at: iso_days_ago(5) },
  { ...base_record({ id: 'aud-4' }), reference: 'AUD-0004', actor_person_id: IDS.person.sara, actor_name: 'Sara Malik', action: 'login', resource_type: 'session', resource_id: 'sess-1', resource_label: 'Platform sign-in', scope_level: 'platform', scope_id: 'platform', summary: 'Platform administrator signed in', occurred_at: iso_days_ago(1) },
  { ...base_record({ id: 'aud-5' }), reference: 'AUD-0005', actor_person_id: IDS.person.aisha, actor_name: 'Aisha Rahman', action: 'update', resource_type: 'company', resource_id: IDS.company.uae, resource_label: 'MMC UAE LLC', scope_level: 'company', scope_id: IDS.company.uae, summary: 'Updated company contact details', occurred_at: iso_days_ago(6) },
];

// ---------- Notifications ----------
export const SEED_NOTIFICATIONS: Notification[] = [
  { ...base_record({ id: 'ntf-1' }), title: 'License usage at 14%', body: '7 of 50 licenses are assigned.', kind: 'info', is_read: false, href: '/subscription/licenses' },
  { ...base_record({ id: 'ntf-2' }), title: 'Renewal in 320 days', body: 'Your Growth plan renews automatically.', kind: 'info', is_read: false, href: '/subscription/billing' },
  { ...base_record({ id: 'ntf-3' }), title: 'Enable MFA', body: 'Protect owner accounts with multi-factor authentication.', kind: 'warning', is_read: true, href: '/settings/security' },
];

export const SEED_CREATED_AT = SEED_NOW;
