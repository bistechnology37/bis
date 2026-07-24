'use client';

import { type ReactNode } from 'react';
import * as RadixTabs from '@radix-ui/react-tabs';
import { cn } from '@/lib/cn';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import type {
  AuditEvent,
  HierarchyLevel,
  Membership,
  PersonType,
  UserAccount,
} from '@/types';
import {
  SEED_ORGANIZATION,
  SEED_COMPANIES,
  SEED_BRANCHES,
  SEED_DEPARTMENTS,
} from '@/mock/seed';

// ============================================================
// Shared label maps, badges, tabs and scope resolution for the
// People & Access feature pages. Pure presentation helpers.
// ============================================================

export const PERSON_TYPE_META: Record<PersonType, { label: string; tone: BadgeTone }> = {
  employee: { label: 'Employee', tone: 'brand' },
  customer_contact: { label: 'Customer contact', tone: 'info' },
  supplier_contact: { label: 'Supplier contact', tone: 'accent' },
  partner_contact: { label: 'Partner contact', tone: 'accent' },
  consultant: { label: 'Consultant', tone: 'info' },
  contractor: { label: 'Contractor', tone: 'warning' },
  auditor: { label: 'Auditor', tone: 'neutral' },
  external_user: { label: 'External user', tone: 'neutral' },
  emergency_contact: { label: 'Emergency contact', tone: 'danger' },
};

export function PersonTypeBadge({ type }: { type: PersonType }) {
  const meta = PERSON_TYPE_META[type] ?? { label: type, tone: 'neutral' as BadgeTone };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export const MEMBERSHIP_TYPE_META: Record<Membership['membership_type'], { label: string; tone: BadgeTone }> = {
  internal: { label: 'Internal', tone: 'brand' },
  external: { label: 'External', tone: 'accent' },
  guest: { label: 'Guest', tone: 'neutral' },
};

export const ACCOUNT_STATUS_META: Record<UserAccount['account_status'], { label: string; tone: BadgeTone }> = {
  invited: { label: 'Invited', tone: 'info' },
  active: { label: 'Active', tone: 'success' },
  suspended: { label: 'Suspended', tone: 'danger' },
  locked: { label: 'Locked', tone: 'warning' },
  pending_verification: { label: 'Pending verification', tone: 'warning' },
};

export function AccountStatusBadge({ status }: { status: UserAccount['account_status'] }) {
  const meta = ACCOUNT_STATUS_META[status] ?? { label: status, tone: 'neutral' as BadgeTone };
  return (
    <Badge tone={meta.tone} with_dot>
      {meta.label}
    </Badge>
  );
}

export const AUTH_PROVIDER_LABEL: Record<UserAccount['auth_provider'], string> = {
  email: 'Email & password',
  google: 'Google',
  apple: 'Apple',
  facebook: 'Facebook',
  sso: 'Single sign-on',
};

export const SCOPE_META: Record<HierarchyLevel, { label: string; text_class: string; dot_class: string }> = {
  platform: { label: 'Platform', text_class: 'text-hierarchy-platform', dot_class: 'bg-hierarchy-platform' },
  organization: { label: 'Organization', text_class: 'text-hierarchy-organization', dot_class: 'bg-hierarchy-organization' },
  company: { label: 'Company', text_class: 'text-hierarchy-company', dot_class: 'bg-hierarchy-company' },
  branch: { label: 'Branch', text_class: 'text-hierarchy-branch', dot_class: 'bg-hierarchy-branch' },
  department: { label: 'Department', text_class: 'text-hierarchy-department', dot_class: 'bg-hierarchy-department' },
};

export function ScopeBadge({ level }: { level: HierarchyLevel }) {
  const meta = SCOPE_META[level];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-secondary">
      <span className={cn('size-1.5 rounded-full', meta.dot_class)} aria-hidden />
      {meta.label}
    </span>
  );
}

// Resolve a human scope name from its hierarchy level + id using the seed graph.
const COMPANY_NAME = new Map(SEED_COMPANIES.map((c) => [c.id, c.display_name]));
const BRANCH_NAME = new Map(SEED_BRANCHES.map((b) => [b.id, b.name]));
const DEPARTMENT_NAME = new Map(SEED_DEPARTMENTS.map((d) => [d.id, d.name]));

export function scope_label(level: HierarchyLevel, id: string): string {
  switch (level) {
    case 'platform':
      return 'Platform';
    case 'organization':
      return id === SEED_ORGANIZATION.id ? SEED_ORGANIZATION.name : 'Organization';
    case 'company':
      return COMPANY_NAME.get(id) ?? 'Company';
    case 'branch':
      return BRANCH_NAME.get(id) ?? 'Branch';
    case 'department':
      return DEPARTMENT_NAME.get(id) ?? 'Department';
    default:
      return id;
  }
}

// Audit action grouping → semantic dot colour token + badge tone.
type AuditAction = AuditEvent['action'];

const CREATED_ACTIONS: AuditAction[] = ['create', 'invite', 'assign_role', 'assign', 'approve', 'restore', 'login', 'import'];
const DELETED_ACTIONS: AuditAction[] = ['archive', 'reject', 'logout'];

export function audit_action_dot_class(action: AuditAction): string {
  if (CREATED_ACTIONS.includes(action)) return 'bg-[var(--audit-created)]';
  if (DELETED_ACTIONS.includes(action)) return 'bg-[var(--audit-deleted)]';
  return 'bg-[var(--audit-updated)]';
}

export function audit_action_label(action: AuditAction): string {
  return action.replace(/_/g, ' ');
}

export function AuditActionBadge({ action }: { action: AuditAction }) {
  const tone: BadgeTone = CREATED_ACTIONS.includes(action)
    ? 'success'
    : DELETED_ACTIONS.includes(action)
      ? 'danger'
      : 'info';
  return <Badge tone={tone}>{audit_action_label(action)}</Badge>;
}

// ---------- Tabs (Radix, token-styled) ----------
export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
}

export function Tabs({ tabs, default_value }: { tabs: TabItem[]; default_value?: string }) {
  return (
    <RadixTabs.Root defaultValue={default_value ?? tabs[0]?.value} className="flex flex-col gap-5">
      <RadixTabs.List className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-stroke">
        {tabs.map((tab) => (
          <RadixTabs.Trigger
            key={tab.value}
            value={tab.value}
            className="font-heading -mb-px whitespace-nowrap rounded-t-sm border-b-2 border-transparent px-3 py-2 text-sm tracking-normal text-fg-secondary outline-none hover:text-fg focus-visible:shadow-[var(--focus-ring)] data-[state=active]:border-accent data-[state=active]:text-fg"
          >
            {tab.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {tabs.map((tab) => (
        <RadixTabs.Content key={tab.value} value={tab.value} className="outline-none">
          {tab.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}

export function person_full_name(first: string, middle: string | null, last: string): string {
  return [first, middle, last].filter(Boolean).join(' ');
}
