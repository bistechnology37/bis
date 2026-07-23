import { describe, it, expect } from 'vitest';
import { format_currency, format_date, format_number } from '@/localization/formatters';
import { is_rtl_locale } from '@/localization/dictionaries';
import { has_permission, can, session_can } from '@/permissions/check';
import { get_role_permissions, ALL_PERMISSION_KEYS } from '@/permissions/catalog';
import { suggest_locale_from_country } from '@/config/reference_data';
import { evaluate_password } from '@/config/password_policy';
import type { Session } from '@/types';

describe('formatters', () => {
  it('formats currency with the given precision', () => {
    const out = format_currency(1234.5, { currency: 'USD', decimal_precision: 2 });
    expect(out).toContain('1,234.5');
  });
  it('formats a date with a token format', () => {
    expect(format_date('2026-03-14T00:00:00.000Z', { date_format: 'dd/MM/yyyy' })).toBe('14/03/2026');
    expect(format_date('2026-03-14T00:00:00.000Z', { date_format: 'yyyy-MM-dd' })).toBe('2026-03-14');
  });
  it('formats numbers', () => {
    expect(format_number(1000, { decimal_precision: 0 })).toBe('1,000');
  });
});

describe('localization direction', () => {
  it('marks arabic and urdu as RTL', () => {
    expect(is_rtl_locale('ar')).toBe(true);
    expect(is_rtl_locale('ur')).toBe(true);
    expect(is_rtl_locale('en')).toBe(false);
    expect(is_rtl_locale('hi')).toBe(false);
  });
  it('suggests RTL for GCC countries', () => {
    expect(suggest_locale_from_country('AE')?.ui_direction).toBe('rtl');
    expect(suggest_locale_from_country('GB')?.ui_direction).toBe('ltr');
  });
});

describe('permissions', () => {
  it('checks a specific key', () => {
    const keys = get_role_permissions('company_manager');
    expect(has_permission(keys, 'enterprise.companies.view')).toBe(true);
    expect(can(keys, 'enterprise', 'companies', 'view')).toBe(true);
  });
  it('owner has everything except platform', () => {
    const owner = get_role_permissions('organization_owner');
    expect(owner.some((k) => k.startsWith('platform.'))).toBe(false);
    expect(owner).toContain('enterprise.companies.create');
  });
  it('auditor is read-only', () => {
    const auditor = get_role_permissions('auditor');
    expect(auditor).toContain('audit.events.view');
    expect(auditor.some((k) => k.endsWith('.create') || k.endsWith('.archive'))).toBe(false);
  });
  it('platform admin gate via session_can', () => {
    const session = {
      user: { is_platform_admin: true },
      permission_keys: [],
    } as unknown as Session;
    expect(session_can(session, 'platform.tenants.view')).toBe(true);
    expect(session_can(null, 'platform.tenants.view')).toBe(false);
  });
  it('catalogue is non-empty and well-formed', () => {
    expect(ALL_PERMISSION_KEYS.length).toBeGreaterThan(20);
    expect(ALL_PERMISSION_KEYS.every((k) => k.split('.').length === 3)).toBe(true);
  });
});

describe('password policy', () => {
  it('is invalid until all rules pass', () => {
    expect(evaluate_password('short').is_valid).toBe(false);
    expect(evaluate_password('Str0ng!Passw0rd').is_valid).toBe(true);
  });
});
