import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Boxes,
  BarChart3,
  ScrollText,
  CreditCard,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationKey } from '@/localization/dictionaries';

export interface NavItem {
  label_key: TranslationKey;
  href: string;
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
    items: [{ label_key: 'nav.dashboard', href: '/dashboard' }],
  },
  {
    label_key: 'nav.enterprise',
    icon: Building2,
    items: [
      { label_key: 'nav.organization', href: '/enterprise/organization', permission_any: ['enterprise.organization.view'] },
      { label_key: 'nav.companies', href: '/enterprise/companies', permission_any: ['enterprise.companies.view'] },
      { label_key: 'nav.branches', href: '/enterprise/branches', permission_any: ['enterprise.branches.view'] },
      { label_key: 'nav.departments', href: '/enterprise/departments', permission_any: ['enterprise.departments.view'] },
    ],
  },
  {
    label_key: 'nav.people_access',
    icon: Users,
    items: [
      { label_key: 'nav.people', href: '/people', permission_any: ['access.people.view'] },
      { label_key: 'nav.user_accounts', href: '/user_accounts', permission_any: ['access.user_accounts.view'] },
      { label_key: 'nav.memberships', href: '/memberships', permission_any: ['access.memberships.view'] },
      { label_key: 'nav.invitations', href: '/invitations', permission_any: ['access.invitations.view'] },
      { label_key: 'nav.roles', href: '/roles', permission_any: ['access.roles.view'] },
      { label_key: 'nav.permission_groups', href: '/permission_groups', permission_any: ['access.permission_groups.view'] },
      { label_key: 'nav.access_reviews', href: '/access_reviews', permission_any: ['access.access_reviews.view'] },
    ],
  },
  {
    label_key: 'nav.operations',
    icon: Boxes,
    items: [{ label_key: 'nav.operations', href: '/operations', is_future: true }],
  },
  {
    label_key: 'nav.reports',
    icon: BarChart3,
    items: [{ label_key: 'nav.reports', href: '/reports', is_future: true }],
  },
  {
    label_key: 'nav.audit',
    icon: ScrollText,
    items: [{ label_key: 'nav.audit', href: '/audit', permission_any: ['audit.events.view'] }],
  },
  {
    label_key: 'nav.subscription',
    icon: CreditCard,
    items: [
      { label_key: 'nav.subscription', href: '/subscription', permission_any: ['subscription.subscription.view'] },
      { label_key: 'nav.licenses', href: '/subscription/licenses', permission_any: ['subscription.licenses.view'] },
      { label_key: 'nav.usage', href: '/subscription/usage', permission_any: ['subscription.usage.view'] },
      { label_key: 'nav.billing', href: '/subscription/billing', permission_any: ['subscription.billing.view'] },
    ],
  },
  {
    label_key: 'nav.settings',
    icon: Settings,
    items: [
      { label_key: 'nav.settings', href: '/settings/organization', permission_any: ['settings.organization.view'] },
      { label_key: 'nav.localization', href: '/settings/localization', permission_any: ['settings.localization.view'] },
      { label_key: 'nav.security', href: '/settings/security', permission_any: ['settings.security.view'] },
    ],
  },
];

// Separate platform-admin navigation surface.
export const PLATFORM_NAV: NavGroup = {
  label_key: 'nav.platform_admin',
  icon: ShieldCheck,
  items: [
    { label_key: 'nav.platform_admin', href: '/platform_admin' },
    { label_key: 'nav.tenants', href: '/platform_admin/tenants' },
    { label_key: 'nav.packages', href: '/platform_admin/packages' },
    { label_key: 'nav.subscription', href: '/platform_admin/subscriptions' },
    { label_key: 'nav.licenses', href: '/platform_admin/licenses' },
    { label_key: 'nav.audit', href: '/platform_admin/audit' },
  ],
};
