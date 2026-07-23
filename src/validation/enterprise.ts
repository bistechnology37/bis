import { z } from 'zod';
import type {
  Branch,
  Company,
  Department,
  Organization,
  PostalAddress,
  RegionalSettings,
} from '@/types';
import type { CompanyInput } from '@/services/company_service';
import type { BranchInput } from '@/services/branch_service';
import type { DepartmentInput } from '@/services/department_service';

// ============================================================
// Zod schemas + form<->service mapping helpers for the enterprise
// hierarchy CRUD forms. Forms hold flat string values; helpers rebuild
// the nested service inputs (PostalAddress, regional, nullable fields).
// ============================================================

// Empty string -> null, so optional text fields clear cleanly.
function blank_to_null(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

// A permissive optional-email rule: empty is allowed, otherwise must be valid.
const optional_email = z.union([z.literal(''), z.string().email('Enter a valid email address')]);

// ---------- Organization ----------
export const organization_schema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  legal_name: z.string().trim().optional(),
  organization_type: z.string().trim().min(1, 'Select an organization type'),
  industry: z.string().trim().min(1, 'Select an industry'),
  country: z.string().trim().min(1, 'Select a country'),
  website: z.string().trim().optional(),
  tax_number: z.string().trim().optional(),
  registration_number: z.string().trim().optional(),
});

export type OrganizationFormValues = z.infer<typeof organization_schema>;

export function organization_defaults(org: Organization): OrganizationFormValues {
  return {
    name: org.name,
    legal_name: org.legal_name ?? '',
    organization_type: org.organization_type,
    industry: org.industry,
    country: org.country,
    website: org.website ?? '',
    tax_number: org.tax_number ?? '',
    registration_number: org.registration_number ?? '',
  };
}

export function organization_values_to_patch(v: OrganizationFormValues): Partial<Organization> {
  return {
    name: v.name.trim(),
    legal_name: blank_to_null(v.legal_name),
    organization_type: v.organization_type,
    industry: v.industry,
    country: v.country,
    website: blank_to_null(v.website),
    tax_number: blank_to_null(v.tax_number),
    registration_number: blank_to_null(v.registration_number),
  };
}

// ---------- Company ----------
export const company_schema = z.object({
  legal_name: z.string().trim().min(1, 'Legal name is required'),
  display_name: z.string().trim().min(1, 'Display name is required'),
  company_type: z.string().trim().min(1, 'Select a company type'),
  country: z.string().trim().min(1, 'Select a country'),
  registration_number: z.string().trim().optional(),
  tax_number: z.string().trim().optional(),
  website: z.string().trim().optional(),
  business_email: optional_email,
  business_phone: z.string().trim().optional(),
  address_line1: z.string().trim().optional(),
  address_line2: z.string().trim().optional(),
  address_city: z.string().trim().optional(),
  address_state: z.string().trim().optional(),
  address_postal_code: z.string().trim().optional(),
});

export type CompanyFormValues = z.infer<typeof company_schema>;

export function company_defaults(company?: Company): CompanyFormValues {
  return {
    legal_name: company?.legal_name ?? '',
    display_name: company?.display_name ?? '',
    company_type: company?.company_type ?? '',
    country: company?.country ?? '',
    registration_number: company?.registration_number ?? '',
    tax_number: company?.tax_number ?? '',
    website: company?.website ?? '',
    business_email: company?.business_email ?? '',
    business_phone: company?.business_phone ?? '',
    address_line1: company?.address.line1 ?? '',
    address_line2: company?.address.line2 ?? '',
    address_city: company?.address.city ?? '',
    address_state: company?.address.state ?? '',
    address_postal_code: company?.address.postal_code ?? '',
  };
}

function company_address(v: CompanyFormValues): PostalAddress {
  return {
    line1: blank_to_null(v.address_line1),
    line2: blank_to_null(v.address_line2),
    city: blank_to_null(v.address_city),
    state: blank_to_null(v.address_state),
    postal_code: blank_to_null(v.address_postal_code),
    country: v.country,
  };
}

// For create: regional is inherited from the organization (fetched by caller).
export function company_values_to_input(
  v: CompanyFormValues,
  regional: RegionalSettings,
): CompanyInput {
  return {
    legal_name: v.legal_name.trim(),
    display_name: v.display_name.trim(),
    company_type: v.company_type,
    country: v.country,
    registration_number: blank_to_null(v.registration_number),
    tax_number: blank_to_null(v.tax_number),
    website: blank_to_null(v.website),
    business_email: blank_to_null(v.business_email),
    business_phone: blank_to_null(v.business_phone),
    address: company_address(v),
    regional,
    inherited_fields: [],
  };
}

// For edit: regional stays as configured; only editable fields are patched.
export function company_values_to_patch(v: CompanyFormValues): Partial<CompanyInput> {
  return {
    legal_name: v.legal_name.trim(),
    display_name: v.display_name.trim(),
    company_type: v.company_type,
    country: v.country,
    registration_number: blank_to_null(v.registration_number),
    tax_number: blank_to_null(v.tax_number),
    website: blank_to_null(v.website),
    business_email: blank_to_null(v.business_email),
    business_phone: blank_to_null(v.business_phone),
    address: company_address(v),
  };
}

// ---------- Branch ----------
export const branch_schema = z.object({
  company_id: z.string().trim().min(1, 'Select a parent company'),
  name: z.string().trim().min(1, 'Name is required'),
  branch_type: z.string().trim().min(1, 'Select a branch type'),
  is_head_office: z.boolean(),
  timezone: z.string().trim().min(1, 'Select a timezone'),
  business_email: optional_email,
  business_phone: z.string().trim().optional(),
  address_line1: z.string().trim().optional(),
  address_line2: z.string().trim().optional(),
  address_city: z.string().trim().optional(),
  address_state: z.string().trim().optional(),
  address_postal_code: z.string().trim().optional(),
  address_country: z.string().trim().optional(),
});

export type BranchFormValues = z.infer<typeof branch_schema>;

export function branch_defaults(branch?: Branch): BranchFormValues {
  return {
    company_id: branch?.company_id ?? '',
    name: branch?.name ?? '',
    branch_type: branch?.branch_type ?? '',
    is_head_office: branch?.is_head_office ?? false,
    timezone: branch?.timezone ?? '',
    business_email: branch?.business_email ?? '',
    business_phone: branch?.business_phone ?? '',
    address_line1: branch?.address.line1 ?? '',
    address_line2: branch?.address.line2 ?? '',
    address_city: branch?.address.city ?? '',
    address_state: branch?.address.state ?? '',
    address_postal_code: branch?.address.postal_code ?? '',
    address_country: branch?.address.country ?? '',
  };
}

function branch_address(v: BranchFormValues): PostalAddress {
  return {
    line1: blank_to_null(v.address_line1),
    line2: blank_to_null(v.address_line2),
    city: blank_to_null(v.address_city),
    state: blank_to_null(v.address_state),
    postal_code: blank_to_null(v.address_postal_code),
    country: blank_to_null(v.address_country),
  };
}

export function branch_values_to_input(v: BranchFormValues): BranchInput {
  return {
    company_id: v.company_id,
    name: v.name.trim(),
    branch_type: v.branch_type,
    is_head_office: v.is_head_office,
    business_email: blank_to_null(v.business_email),
    business_phone: blank_to_null(v.business_phone),
    address: branch_address(v),
    timezone: v.timezone,
  };
}

// Edit keeps the parent company fixed (moving branches is out of scope).
export function branch_values_to_patch(v: BranchFormValues): Partial<BranchInput> {
  return {
    name: v.name.trim(),
    branch_type: v.branch_type,
    is_head_office: v.is_head_office,
    business_email: blank_to_null(v.business_email),
    business_phone: blank_to_null(v.business_phone),
    address: branch_address(v),
    timezone: v.timezone,
  };
}

// ---------- Department ----------
export const department_schema = z.object({
  branch_id: z.string().trim().min(1, 'Select a parent branch'),
  name: z.string().trim().min(1, 'Name is required'),
  department_type: z.string().trim().min(1, 'Select a department type'),
  cost_center: z.string().trim().optional(),
});

export type DepartmentFormValues = z.infer<typeof department_schema>;

export function department_defaults(department?: Department): DepartmentFormValues {
  return {
    branch_id: department?.branch_id ?? '',
    name: department?.name ?? '',
    department_type: department?.department_type ?? '',
    cost_center: department?.cost_center ?? '',
  };
}

export function department_values_to_input(v: DepartmentFormValues): DepartmentInput {
  return {
    branch_id: v.branch_id,
    name: v.name.trim(),
    department_type: v.department_type,
    cost_center: blank_to_null(v.cost_center),
  };
}

export function department_values_to_patch(v: DepartmentFormValues): Partial<DepartmentInput> {
  return {
    name: v.name.trim(),
    department_type: v.department_type,
    cost_center: blank_to_null(v.cost_center),
  };
}
