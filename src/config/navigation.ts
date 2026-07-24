import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Building2,
  Network,
  GitBranch,
  Boxes,
  Users,
  UserCog,
  Contact,
  Mail,
  ShieldCheck,
  KeyRound,
  ClipboardCheck,
  Workflow,
  BarChart3,
  ScrollText,
  CreditCard,
  BadgeCheck,
  Gauge,
  Receipt,
  Settings,
  Globe,
  Lock,
  ShieldAlert,
  Package,
} from 'lucide-react';
import type { TranslationKey } from '@/localization/dictionaries';

export interface NavItem {
  label_key: TranslationKey;
  href: string;
  icon: LucideIcon;
  // Any of these permission keys grants visibility (empty = always visible).
  permission_any?: string[];
  // Future modules render disabled with a "not in this phase" note.
  is_future?: boolean;
}

export interface NavGroup {
  label_key: TranslationKey;
  icon: LucideIcon;
  items: NavItem[];
}

// Sidebar model. Visibility is permission-aware; the shell filters items the
// active session cannot access. Future modules are shown disabled, never faked.
export const NAV_GROUPS: NavGroup[] = [
  {
    label_key: 'nav.dashboard',
    icon: LayoutDashboard,
    items: [{ label_key: 'nav.dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label_key: 'nav.enterprise',
    icon: Building2,
    items: [
      { label_key: 'nav.organization', href: '/enterprise/organization', icon: Network, permission_any: ['enterprise.organization.view'] },
      { label_key: 'nav.companies', href: '/enterprise/companies', icon: Building2, permission_any: ['enterprise.companies.view'] },
      { label_key: 'nav.branches', href: '/enterprise/branches', icon: GitBranch, permission_any: ['enterprise.branches.view'] },
      { label_key: 'nav.departments', href: '/enterprise/departments', icon: Boxes, permission_any: ['enterprise.departments.view'] },
    ],
  },
  {
    label_key: 'nav.people_access',
    icon: Users,
    items: [
      { label_key: 'nav.people', href: '/people', icon: Users, permission_any: ['access.people.view'] },
      { label_key: 'nav.user_accounts', href: '/user_accounts', icon: UserCog, permission_any: ['access.user_accounts.view'] },
      { label_key: 'nav.memberships', href: '/memberships', icon: Contact, permission_any: ['access.memberships.view'] },
      { label_key: 'nav.invitations', href: '/invitations', icon: Mail, permission_any: ['access.invitations.view'] },
      { label_key: 'nav.roles', href: '/roles', icon: ShieldCheck, permission_any: ['access.roles.view'] },
      { label_key: 'nav.permission_groups', href: '/permission_groups', icon: KeyRound, permission_any: ['access.permission_groups.view'] },
      { label_key: 'nav.access_reviews', href: '/access_reviews', icon: ClipboardCheck, permission_any: ['access.access_reviews.view'] },
    ],
  },
  {
    label_key: 'nav.operations',
    icon: Workflow,
    items: [{ label_key: 'nav.operations', href: '/operations', icon: Workflow, is_future: true }],
  },
  {
    label_key: 'nav.reports',
    icon: BarChart3,
    items: [{ label_key: 'nav.reports', href: '/reports', icon: BarChart3, is_future: true }],
  },
  {
    label_key: 'nav.audit',
    icon: ScrollText,
    items: [{ label_key: 'nav.audit', href: '/audit', icon: ScrollText, permission_any: ['audit.events.view'] }],
  },
  {
    label_key: 'nav.subscription',
    icon: CreditCard,
    items: [
      { label_key: 'nav.subscription', href: '/subscription', icon: CreditCard, permission_any: ['subscription.subscription.view'] },
      { label_key: 'nav.licenses', href: '/subscription/licenses', icon: BadgeCheck, permission_any: ['subscription.licenses.view'] },
      { label_key: 'nav.usage', href: '/subscription/usage', icon: Gauge, permission_any: ['subscription.usage.view'] },
      { label_key: 'nav.billing', href: '/subscription/billing', icon: Receipt, permission_any: ['subscription.billing.view'] },
    ],
  },
  {
    label_key: 'nav.settings',
    icon: Settings,
    items: [
      { label_key: 'nav.settings', href: '/settings/organization', icon: Settings, permission_any: ['settings.organization.view'] },
      { label_key: 'nav.localization', href: '/settings/localization', icon: Globe, permission_any: ['settings.localization.view'] },
      { label_key: 'nav.security', href: '/settings/security', icon: Lock, permission_any: ['settings.security.view'] },
    ],
  },
];

// Separate platform-admin navigation surface.
export const PLATFORM_NAV: NavGroup = {
  label_key: 'nav.platform_admin',
  icon: ShieldAlert,
  items: [
    { label_key: 'nav.platform_admin', href: '/platform_admin', icon: Gauge },
    { label_key: 'nav.tenants', href: '/platform_admin/tenants', icon: Building2 },
    { label_key: 'nav.packages', href: '/platform_admin/packages', icon: Package },
    { label_key: 'nav.subscription', href: '/platform_admin/subscriptions', icon: CreditCard },
    { label_key: 'nav.licenses', href: '/platform_admin/licenses', icon: BadgeCheck },
    { label_key: 'nav.audit', href: '/platform_admin/audit', icon: ScrollText },
  ],
};
