import { z } from 'zod';

// ============================================================
// Validation schemas for the Settings + Subscription feature area.
// Kept framework-agnostic (plain zod) so they can drive react-hook-form
// via @hookform/resolvers/zod on any page.
// ============================================================

// A website field that is optional but, when present, must be a valid URL.
const optional_url = z
  .string()
  .trim()
  .max(255, 'Too long')
  .refine((value) => value === '' || /^https?:\/\/.+/i.test(value), {
    message: 'Enter a full URL starting with http:// or https://',
  });

const optional_email = z
  .string()
  .trim()
  .max(255, 'Too long')
  .refine((value) => value === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), {
    message: 'Enter a valid email address',
  });

// ---------- Organization profile ----------
export const organization_profile_schema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(160, 'Too long'),
  legal_name: z.string().trim().max(200, 'Too long'),
  organization_type: z.string().trim().min(1, 'Select a type'),
  industry: z.string().trim().min(1, 'Select an industry'),
  country: z.string().trim().min(1, 'Select a country'),
  website: optional_url,
  tax_number: z.string().trim().max(64, 'Too long'),
  registration_number: z.string().trim().max(64, 'Too long'),
});

export type OrganizationProfileValues = z.infer<typeof organization_profile_schema>;

// ---------- Company profile ----------
export const company_profile_schema = z.object({
  display_name: z.string().trim().min(2, 'Display name is required').max(160, 'Too long'),
  legal_name: z.string().trim().min(2, 'Legal name is required').max(200, 'Too long'),
  company_type: z.string().trim().min(1, 'Select a type'),
  country: z.string().trim().min(1, 'Select a country'),
  website: optional_url,
  tax_number: z.string().trim().max(64, 'Too long'),
  registration_number: z.string().trim().max(64, 'Too long'),
  business_email: optional_email,
  business_phone: z.string().trim().max(40, 'Too long'),
});

export type CompanyProfileValues = z.infer<typeof company_profile_schema>;

// ---------- Localization (RegionalSettings) ----------
export const localization_schema = z.object({
  default_language: z.string().trim().min(1, 'Select a language'),
  additional_languages: z.array(z.string()).default([]),
  ui_direction: z.enum(['ltr', 'rtl']),
  timezone: z.string().trim().min(1, 'Select a timezone'),
  date_format: z.string().trim().min(1, 'Select a date format'),
  time_format: z.enum(['12h', '24h']),
  first_day_of_week: z.enum(['saturday', 'sunday', 'monday']),
  currency: z.string().trim().min(1, 'Select a currency'),
  decimal_precision: z.coerce.number().int().min(0, 'Min 0').max(4, 'Max 4'),
  decimal_separator: z.enum(['.', ',']),
  thousands_separator: z.enum([',', '.', ' ', 'none']),
  fiscal_year_start_month: z.coerce.number().int().min(1, 'Min 1').max(12, 'Max 12'),
  fiscal_periods: z.coerce.number().int().min(1, 'Min 1').max(53, 'Max 53'),
});

export type LocalizationValues = z.infer<typeof localization_schema>;
