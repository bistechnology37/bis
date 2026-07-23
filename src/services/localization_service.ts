import {
  COUNTRIES,
  CURRENCIES,
  LANGUAGES,
  TIMEZONES,
  DATE_FORMATS,
  suggest_locale_from_country,
} from '@/config/reference_data';

// Read-only lookups + the country -> locale suggestion engine. Synchronous
// (reference data), exposed as a service so it can later hit a real endpoint.
export const localization_service = {
  countries: () => COUNTRIES,
  currencies: () => CURRENCIES,
  languages: () => LANGUAGES,
  timezones: () => TIMEZONES,
  date_formats: () => DATE_FORMATS,
  suggest_for_country: (country_code: string) => suggest_locale_from_country(country_code),
};
