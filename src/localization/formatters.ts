import type { RegionalSettings } from '@/types';
import { find_currency } from '@/config/reference_data';

// Locale-aware formatters driven by RegionalSettings. All use Intl so the
// output honours the active company's regional configuration, not a global.

function resolve_intl_locale(settings?: Partial<RegionalSettings>): string {
  const lang = settings?.default_language ?? 'en';
  // Map to a reasonable BCP-47 tag; GCC currencies read well with -u-nu-latn.
  return lang === 'ar' ? 'ar' : lang;
}

export function format_currency(
  amount: number,
  settings?: Partial<RegionalSettings>,
  currency_override?: string,
): string {
  const currency = currency_override ?? settings?.currency ?? 'USD';
  const precision = settings?.decimal_precision ?? find_currency(currency)?.decimal_precision ?? 2;
  try {
    return new Intl.NumberFormat(resolve_intl_locale(settings), {
      style: 'currency',
      currency,
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(precision)}`;
  }
}

export function format_number(value: number, settings?: Partial<RegionalSettings>): string {
  const precision = settings?.decimal_precision ?? 2;
  try {
    return new Intl.NumberFormat(resolve_intl_locale(settings), {
      minimumFractionDigits: 0,
      maximumFractionDigits: precision,
    }).format(value);
  } catch {
    return String(value);
  }
}

// Convert a token date format (dd/MM/yyyy) into Intl parts, then format.
export function format_date(
  input: string | Date,
  settings?: Partial<RegionalSettings>,
): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '—';
  const fmt = settings?.date_format ?? 'dd/MM/yyyy';
  const day = String(date.getDate()).padStart(2, '0');
  const month_num = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  const month_short = date.toLocaleString('en', { month: 'short' });
  return fmt
    .replace('yyyy', year)
    .replace('MMM', month_short)
    .replace('MM', month_num)
    .replace('dd', day);
}

export function format_time(input: string | Date, settings?: Partial<RegionalSettings>): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(resolve_intl_locale(settings), {
    hour: '2-digit',
    minute: '2-digit',
    hour12: settings?.time_format !== '24h',
  }).format(date);
}

export function format_datetime(input: string | Date, settings?: Partial<RegionalSettings>): string {
  return `${format_date(input, settings)} · ${format_time(input, settings)}`;
}

// Relative time for audit/activity feeds (e.g. "3 hours ago").
export function format_relative(input: string | Date): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  const diff_ms = date.getTime() - Date.now();
  const abs = Math.abs(diff_ms);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000000],
    ['month', 2592000000],
    ['day', 86400000],
    ['hour', 3600000],
    ['minute', 60000],
    ['second', 1000],
  ];
  for (const [unit, ms] of units) {
    if (abs >= ms || unit === 'second') {
      return rtf.format(Math.round(diff_ms / ms), unit);
    }
  }
  return 'just now';
}
