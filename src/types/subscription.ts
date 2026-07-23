import type { BaseRecord, UuidLike } from './common';

// ============================================================
// Packages, subscriptions, licenses, entitlements and quotas.
// Package pricing/names are DEMONSTRATION DATA, not client-approved.
// ============================================================

export type SupportLevel = 'standard' | 'priority' | 'dedicated';
export type BillingCycle = 'monthly' | 'annual';

export interface PackageModule {
  key: string;
  name: string;
  is_included: boolean;
  is_available_in_phase: boolean;
}

export interface Package extends BaseRecord {
  code: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  currency: string;
  is_recommended: boolean;
  is_contact_sales: boolean;
  included_user_licenses: number;
  company_limit: number;
  branch_limit: number;
  storage_quota_gb: number;
  modules: PackageModule[];
  support_level: SupportLevel;
  has_custom_roles: boolean;
  has_audit_features: boolean;
  package_status: 'available' | 'legacy' | 'hidden';
  // Explicit marker so UI can label pricing as illustrative.
  is_demonstration_pricing: boolean;
}

export interface Subscription extends BaseRecord {
  code: string;
  organization_id: UuidLike;
  package_id: UuidLike;
  billing_cycle: BillingCycle;
  currency: string;
  subscription_status: 'trialing' | 'active' | 'past_due' | 'cancelled' | 'pending';
  started_at: string;
  renews_at: string;
  seats_purchased: number;
  amount: number;
}

export interface License extends BaseRecord {
  code: string;
  subscription_id: UuidLike;
  license_type: 'full' | 'limited' | 'external';
  assigned_person_id: UuidLike | null;
  assigned_at: string | null;
  license_status: 'available' | 'assigned' | 'suspended';
}

export interface Entitlement {
  key: string;
  name: string;
  is_enabled: boolean;
  source_package_id: UuidLike;
}

export interface Quota {
  key: string;
  name: string;
  used: number;
  limit: number; // -1 for unlimited
  unit: 'count' | 'gb';
}

export interface BillingRecord extends BaseRecord {
  code: string;
  subscription_id: UuidLike;
  amount: number;
  currency: string;
  billing_status: 'paid' | 'pending' | 'failed' | 'refunded';
  issued_at: string;
  period_label: string;
}
