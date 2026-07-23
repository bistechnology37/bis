import type { BaseRecord, UuidLike } from './common';
import type { RegionalSettings, PostalAddress } from './enterprise';
import type { BillingCycle } from './subscription';

// ============================================================
// Onboarding wizard: draft persistence, registration, payment,
// provisioning. Draft never stores passwords / card details / tokens.
// ============================================================

export type OnboardingStep =
  | 'package'
  | 'account'
  | 'verify_email'
  | 'organization'
  | 'company_setup'
  | 'company_legal'
  | 'company_contact'
  | 'localization'
  | 'review'
  | 'billing'
  | 'payment'
  | 'provisioning'
  | 'welcome';

export const ONBOARDING_STEP_ORDER: OnboardingStep[] = [
  'package',
  'account',
  'verify_email',
  'organization',
  'company_setup',
  'company_legal',
  'company_contact',
  'localization',
  'review',
  'billing',
  'payment',
  'provisioning',
  'welcome',
];

export type StepState = 'not_started' | 'in_progress' | 'complete' | 'needs_attention';

export interface AdminAccountDraft {
  first_name: string;
  middle_name?: string;
  last_name: string;
  email: string;
  username?: string;
  mobile_country_code: string;
  mobile_number: string;
  preferred_language: string;
  country: string;
  city: string;
  // Passwords are intentionally excluded from the persisted draft.
  terms_accepted: boolean;
  marketing_consent?: boolean;
  auth_provider?: 'email' | 'google' | 'apple' | 'facebook' | 'sso';
}

export interface OrganizationDraft {
  name: string;
  organization_type: string;
  industry: string;
  country: string;
  default_currency: string;
  default_language: string;
  timezone: string;
  website?: string;
  tax_number?: string;
  registration_number?: string;
  logo_url?: string | null;
}

export interface CompanyDraft {
  inheritance_choice: 'inherit' | 'custom';
  legal_name: string;
  display_name: string;
  company_code?: string;
  company_type: string;
  country: string;
  registration_number?: string;
  tax_number?: string;
  website?: string;
  logo_url?: string | null;
  business_email?: string;
  business_phone?: string;
  address: PostalAddress;
  inherited_fields: string[];
}

export interface BillingDraft {
  billing_name: string;
  billing_email: string;
  tax_registration_number?: string;
  use_company_address: boolean;
  address: PostalAddress;
  payment_method: 'card' | 'bank_transfer' | 'provider';
}

// Versioned draft persisted to localStorage via a repository.
export interface OnboardingDraft {
  id: UuidLike;
  version: number; // schema version for migrations
  reference: string;
  current_step: OnboardingStep;
  step_states: Record<OnboardingStep, StepState>;
  package_id: string | null;
  billing_cycle: BillingCycle;
  currency: string;
  account: Partial<AdminAccountDraft>;
  organization: Partial<OrganizationDraft>;
  company: Partial<CompanyDraft>;
  regional: Partial<RegionalSettings>;
  billing: Partial<BillingDraft>;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

// A partial draft update. step_states accepts a partial map so callers can
// mark a single step without supplying every step's state.
export type OnboardingDraftPatch = Partial<Omit<OnboardingDraft, 'step_states'>> & {
  step_states?: Partial<Record<OnboardingStep, StepState>>;
};

export interface RegistrationRequest extends BaseRecord {
  reference: string;
  email: string;
  admin_name: string;
  package_id: string;
  registration_status:
    | 'started'
    | 'account_created'
    | 'email_verified'
    | 'details_complete'
    | 'paid'
    | 'provisioned'
    | 'activated';
}

// ---------- Email verification ----------
export type VerificationOutcome =
  | 'pending'
  | 'success'
  | 'expired'
  | 'invalid'
  | 'already_used'
  | 'wrong_account'
  | 'rate_limited';

// ---------- Payment ----------
export type PaymentOutcome =
  | 'processing'
  | 'success'
  | 'pending'
  | 'unknown'
  | 'declined'
  | 'cancelled'
  | 'network_error'
  | 'success_activation_delayed';

export interface PaymentAttempt extends BaseRecord {
  reference: string;
  idempotency_key: string;
  registration_reference: string;
  amount: number;
  currency: string;
  method: 'card' | 'bank_transfer' | 'provider';
  outcome: PaymentOutcome;
}

// ---------- Provisioning ----------
export type ProvisioningStageKey =
  | 'registration_confirmed'
  | 'person_created'
  | 'account_activated'
  | 'tenant_created'
  | 'company_created'
  | 'membership_created'
  | 'owner_assigned'
  | 'company_manager_assigned'
  | 'subscription_created'
  | 'entitlements_applied'
  | 'licenses_created'
  | 'quotas_created'
  | 'settings_created'
  | 'roles_created'
  | 'permission_groups_created'
  | 'tenant_activated'
  | 'session_prepared'
  | 'dashboard_ready';

export type ProvisioningStageStatus = 'pending' | 'running' | 'complete' | 'failed';

export interface ProvisioningStage {
  key: ProvisioningStageKey;
  label: string;
  status: ProvisioningStageStatus;
}

export interface ProvisioningJob extends BaseRecord {
  reference: string;
  registration_reference: string;
  stages: ProvisioningStage[];
  current_stage: ProvisioningStageKey;
  percent_complete: number;
  job_status: 'queued' | 'running' | 'complete' | 'failed';
  failed_stage: ProvisioningStageKey | null;
}
