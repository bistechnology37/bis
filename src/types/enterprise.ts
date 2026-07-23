import type { BaseRecord, UuidLike } from './common';

// ============================================================
// Enterprise hierarchy: Organization > Company > Branch > Department
// Cardinality is strict — each child belongs to exactly one parent.
// ============================================================

export type HierarchyLevel =
  | 'platform'
  | 'organization'
  | 'company'
  | 'branch'
  | 'department';

export interface RegionalSettings {
  currency: string; // ISO 4217, e.g. AED
  timezone: string; // IANA, e.g. Asia/Dubai
  default_language: string; // BCP-47, e.g. en
  ui_direction: 'ltr' | 'rtl';
  date_format: string; // e.g. dd/MM/yyyy
  time_format: '12h' | '24h';
  first_day_of_week: 'saturday' | 'sunday' | 'monday';
  decimal_precision: number;
  decimal_separator: '.' | ',';
  thousands_separator: ',' | '.' | ' ' | 'none';
  fiscal_year_start_month: number; // 1-12
  fiscal_periods: number; // e.g. 12
}

export interface Organization extends BaseRecord {
  code: string; // business-readable, e.g. ORG-MMC
  name: string;
  legal_name: string | null;
  organization_type: string;
  industry: string;
  country: string; // ISO 3166-1 alpha-2
  website: string | null;
  tax_number: string | null;
  registration_number: string | null;
  logo_url: string | null;
  regional: RegionalSettings;
}

export interface Company extends BaseRecord {
  code: string; // e.g. CMP-0001
  organization_id: UuidLike;
  legal_name: string;
  display_name: string;
  company_type: string;
  country: string;
  registration_number: string | null;
  tax_number: string | null;
  website: string | null;
  logo_url: string | null;
  business_email: string | null;
  business_phone: string | null;
  address: PostalAddress;
  regional: RegionalSettings;
  // Which fields were inherited from the organization vs customised.
  inherited_fields: string[];
}

export interface PostalAddress {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface Branch extends BaseRecord {
  code: string; // e.g. BR-0001
  company_id: UuidLike;
  name: string;
  branch_type: string;
  is_head_office: boolean;
  business_email: string | null;
  business_phone: string | null;
  address: PostalAddress;
  timezone: string;
}

export interface Department extends BaseRecord {
  code: string; // e.g. DEP-0001
  branch_id: UuidLike;
  name: string;
  department_type: string;
  cost_center: string | null;
  parent_department_id: UuidLike | null;
  head_person_id: UuidLike | null;
}

// A resolved node used by hierarchy/tree views and the context switcher.
export interface HierarchyNode {
  id: UuidLike;
  level: HierarchyLevel;
  code: string;
  name: string;
  parent_id: UuidLike | null;
  child_count: number;
  status: BaseRecord['status'];
}
