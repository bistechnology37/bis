import type { RecordStatus } from '@/types';
import type { Tenant, Subscription, Package } from '@/types';
import { StatusBadge } from '@/components/ui/status_badge';
import { Badge, type BadgeTone } from '@/components/ui/badge';

// ---- Tenant lifecycle -> record-status badge ----
// Tenant lifecycle is a superset of RecordStatus, so we map it onto the
// closest record status (colour) and always supply an explicit label.
const TENANT_STATUS_MAP: Record<Tenant['tenant_status'], { status: RecordStatus; label: string }> = {
  provisioning: { status: 'draft', label: 'Provisioning' },
  active: { status: 'active', label: 'Active' },
  suspended: { status: 'suspended', label: 'Suspended' },
  closed: { status: 'archived', label: 'Closed' },
};

export function TenantStatusBadge({ status }: { status: Tenant['tenant_status'] }) {
  const cfg = TENANT_STATUS_MAP[status] ?? TENANT_STATUS_MAP.active;
  return <StatusBadge status={cfg.status} label={cfg.label} />;
}

// ---- Subscription lifecycle badge ----
const SUBSCRIPTION_STATUS_MAP: Record<
  Subscription['subscription_status'],
  { tone: BadgeTone; label: string }
> = {
  trialing: { tone: 'info', label: 'Trialing' },
  active: { tone: 'success', label: 'Active' },
  past_due: { tone: 'warning', label: 'Past due' },
  cancelled: { tone: 'neutral', label: 'Cancelled' },
  pending: { tone: 'warning', label: 'Pending' },
};

export function SubscriptionStatusBadge({ status }: { status: Subscription['subscription_status'] }) {
  const cfg = SUBSCRIPTION_STATUS_MAP[status] ?? SUBSCRIPTION_STATUS_MAP.active;
  return (
    <Badge tone={cfg.tone} with_dot>
      {cfg.label}
    </Badge>
  );
}

// ---- Package availability badge ----
const PACKAGE_STATUS_MAP: Record<Package['package_status'], { tone: BadgeTone; label: string }> = {
  available: { tone: 'success', label: 'Available' },
  legacy: { tone: 'warning', label: 'Legacy' },
  hidden: { tone: 'neutral', label: 'Hidden' },
};

export function PackageStatusBadge({ status }: { status: Package['package_status'] }) {
  const cfg = PACKAGE_STATUS_MAP[status] ?? PACKAGE_STATUS_MAP.available;
  return (
    <Badge tone={cfg.tone} with_dot>
      {cfg.label}
    </Badge>
  );
}

// ---- Support level badge (illustrative tiers) ----
const SUPPORT_LEVEL_MAP: Record<Package['support_level'], { tone: BadgeTone; label: string }> = {
  standard: { tone: 'neutral', label: 'Standard support' },
  priority: { tone: 'info', label: 'Priority support' },
  dedicated: { tone: 'brand', label: 'Dedicated support' },
};

export function SupportLevelBadge({ level }: { level: Package['support_level'] }) {
  const cfg = SUPPORT_LEVEL_MAP[level] ?? SUPPORT_LEVEL_MAP.standard;
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
