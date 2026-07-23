// Reference lookups for selects and the country -> locale suggestion engine.
// A pragmatic subset weighted toward the demo's GCC footprint; extend freely.

export interface CountryRef {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  dial_code: string;
  currency: string;
  timezone: string;
  languages: string[];
  direction: 'ltr' | 'rtl';
  date_format: string;
  first_day_of_week: 'saturday' | 'sunday' | 'monday';
}

export const COUNTRIES: CountryRef[] = [
  { code: 'AE', name: 'United Arab Emirates', dial_code: '+971', currency: 'AED', timezone: 'Asia/Dubai', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'SA', name: 'Saudi Arabia', dial_code: '+966', currency: 'SAR', timezone: 'Asia/Riyadh', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'QA', name: 'Qatar', dial_code: '+974', currency: 'QAR', timezone: 'Asia/Qatar', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'OM', name: 'Oman', dial_code: '+968', currency: 'OMR', timezone: 'Asia/Muscat', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'BH', name: 'Bahrain', dial_code: '+973', currency: 'BHD', timezone: 'Asia/Bahrain', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'KW', name: 'Kuwait', dial_code: '+965', currency: 'KWD', timezone: 'Asia/Kuwait', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'sunday' },
  { code: 'EG', name: 'Egypt', dial_code: '+20', currency: 'EGP', timezone: 'Africa/Cairo', languages: ['ar', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'saturday' },
  { code: 'IN', name: 'India', dial_code: '+91', currency: 'INR', timezone: 'Asia/Kolkata', languages: ['hi', 'en'], direction: 'ltr', date_format: 'dd/MM/yyyy', first_day_of_week: 'monday' },
  { code: 'PK', name: 'Pakistan', dial_code: '+92', currency: 'PKR', timezone: 'Asia/Karachi', languages: ['ur', 'en'], direction: 'rtl', date_format: 'dd/MM/yyyy', first_day_of_week: 'monday' },
  { code: 'GB', name: 'United Kingdom', dial_code: '+44', currency: 'GBP', timezone: 'Europe/London', languages: ['en'], direction: 'ltr', date_format: 'dd/MM/yyyy', first_day_of_week: 'monday' },
  { code: 'US', name: 'United States', dial_code: '+1', currency: 'USD', timezone: 'America/New_York', languages: ['en'], direction: 'ltr', date_format: 'MM/dd/yyyy', first_day_of_week: 'sunday' },
  { code: 'DE', name: 'Germany', dial_code: '+49', currency: 'EUR', timezone: 'Europe/Berlin', languages: ['en'], direction: 'ltr', date_format: 'dd.MM.yyyy', first_day_of_week: 'monday' },
  { code: 'SG', name: 'Singapore', dial_code: '+65', currency: 'SGD', timezone: 'Asia/Singapore', languages: ['en'], direction: 'ltr', date_format: 'dd/MM/yyyy', first_day_of_week: 'monday' },
];

export interface CurrencyRef {
  code: string;
  name: string;
  symbol: string;
  decimal_precision: number;
}

export const CURRENCIES: CurrencyRef[] = [
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', decimal_precision: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', decimal_precision: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', decimal_precision: 2 },
  { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', decimal_precision: 3 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', decimal_precision: 3 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', decimal_precision: 3 },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', decimal_precision: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', decimal_precision: 2 },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', decimal_precision: 2 },
  { code: 'USD', name: 'US Dollar', symbol: '$', decimal_precision: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', decimal_precision: 2 },
  { code: 'GBP', name: 'Pound Sterling', symbol: '£', decimal_precision: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimal_precision: 2 },
];

export const TIMEZONES: string[] = [
  'Asia/Dubai',
  'Asia/Riyadh',
  'Asia/Qatar',
  'Asia/Muscat',
  'Asia/Bahrain',
  'Asia/Kuwait',
  'Asia/Kolkata',
  'Asia/Karachi',
  'Asia/Singapore',
  'Africa/Cairo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'UTC',
];

export interface LanguageRef {
  code: string;
  name: string; // English name
  native_name: string;
  direction: 'ltr' | 'rtl';
  is_fully_translated: boolean;
}

export const LANGUAGES: LanguageRef[] = [
  { code: 'en', name: 'English', native_name: 'English', direction: 'ltr', is_fully_translated: true },
  { code: 'ar', name: 'Arabic', native_name: 'العربية', direction: 'rtl', is_fully_translated: true },
  { code: 'hi', name: 'Hindi', native_name: 'हिन्दी', direction: 'ltr', is_fully_translated: false },
  { code: 'ur', name: 'Urdu', native_name: 'اردو', direction: 'rtl', is_fully_translated: false },
];

export const DATE_FORMATS = ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'dd.MM.yyyy', 'dd MMM yyyy'];

export const ORGANIZATION_TYPES = [
  'Holding Group',
  'Private Company',
  'Public Company',
  'Limited Liability Company',
  'Partnership',
  'Sole Establishment',
  'Non-Profit',
  'Government Entity',
];

export const COMPANY_TYPES = [
  'Limited Liability Company',
  'Public Joint Stock Company',
  'Private Joint Stock Company',
  'Branch of Foreign Company',
  'Free Zone Establishment',
  'Sole Establishment',
];

export const INDUSTRIES = [
  'Construction & Engineering',
  'Real Estate',
  'Manufacturing',
  'Retail & Trading',
  'Logistics & Transportation',
  'Oil & Gas',
  'Healthcare',
  'Information Technology',
  'Financial Services',
  'Hospitality',
  'Education',
  'Professional Services',
];

export const BRANCH_TYPES = ['Head Office', 'Regional Office', 'Sales Office', 'Warehouse', 'Retail Outlet'];

export const DEPARTMENT_TYPES = [
  'Finance',
  'Human Resources',
  'Operations',
  'Procurement',
  'Information Technology',
  'Sales & Marketing',
  'Legal & Compliance',
];

export function find_country(code: string): CountryRef | undefined {
  return COUNTRIES.find((c) => c.code === code);
}

export function find_currency(code: string): CurrencyRef | undefined {
  return CURRENCIES.find((c) => c.code === code);
}

export function find_language(code: string): LanguageRef | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

// Suggest locale defaults from a selected country (all reviewable/editable).
export function suggest_locale_from_country(country_code: string) {
  const country = find_country(country_code);
  if (!country) return null;
  const currency = find_currency(country.currency);
  return {
    currency: country.currency,
    timezone: country.timezone,
    default_language: country.languages[0],
    ui_direction: country.direction,
    date_format: country.date_format,
    first_day_of_week: country.first_day_of_week,
    languages: country.languages,
    decimal_precision: currency?.decimal_precision ?? 2,
  };
}
