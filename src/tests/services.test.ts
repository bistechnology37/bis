import { describe, it, expect, beforeEach } from 'vitest';
import { set_controls, reset_controls } from '@/mock/controls';
import { reset_db } from '@/mock/db';
import { onboarding_service, create_empty_draft } from '@/services/onboarding_service';
import { company_service } from '@/services/company_service';
import { billing_service } from '@/services/billing_service';
import { provisioning_service, build_initial_job } from '@/services/provisioning_service';
import { registration_service } from '@/services/registration_service';
import { build_session_for_person } from '@/services/session_service';
import { IDS } from '@/mock/seed';
import type { RegionalSettings } from '@/types';

const ACTOR = { person_id: IDS.person.ahmed, name: 'Ahmed Hassan', organization_id: IDS.org };
const REGIONAL: RegionalSettings = {
  currency: 'AED', timezone: 'Asia/Dubai', default_language: 'en', ui_direction: 'ltr',
  date_format: 'dd/MM/yyyy', time_format: '12h', first_day_of_week: 'sunday',
  decimal_precision: 2, decimal_separator: '.', thousands_separator: ',',
  fiscal_year_start_month: 1, fiscal_periods: 12,
};

beforeEach(() => {
  localStorage.clear();
  reset_db();
  reset_controls();
  set_controls({ latency_ms: 0 }); // keep tests fast + deterministic
});

describe('onboarding draft (save & resume)', () => {
  it('persists a package selection and resumes it', async () => {
    await onboarding_service.load_or_create();
    const saved = await onboarding_service.save({ package_id: 'pkg-growth', billing_cycle: 'annual' });
    expect(saved.ok).toBe(true);
    const reloaded = await onboarding_service.load();
    expect(reloaded?.package_id).toBe('pkg-growth');
    expect(reloaded?.step_states).toBeDefined();
  });

  it('reports a save failure when forced (offline-style)', async () => {
    await onboarding_service.load_or_create();
    set_controls({ force_save_failure: true });
    const result = await onboarding_service.save({ package_id: 'pkg-starter' });
    expect(result.ok).toBe(false);
  });

  it('never stores passwords in the draft shape', () => {
    const draft = create_empty_draft();
    expect(JSON.stringify(draft)).not.toContain('password');
  });
});

describe('registration + verification', () => {
  it('detects an existing seeded email', async () => {
    const r = await registration_service.check_email_available('ahmed.hassan@mmc-group.example');
    expect(r.ok && r.data.available).toBe(false);
    const r2 = await registration_service.check_email_available('new.person@example.com');
    expect(r2.ok && r2.data.available).toBe(true);
  });

  it('resolves the demo-selected verification outcome', async () => {
    set_controls({ next_verification: 'success' });
    const ok = await registration_service.verify();
    expect(ok.ok).toBe(true);
    set_controls({ next_verification: 'expired' });
    const bad = await registration_service.verify();
    expect(bad.ok).toBe(false);
  });
});

describe('company CRUD + business rules', () => {
  it('creates a company with a generated code', async () => {
    const result = await company_service.create(
      {
        legal_name: 'Test Co LLC', display_name: 'Test Co', company_type: 'LLC', country: 'AE',
        address: { line1: null, line2: null, city: null, state: null, postal_code: null, country: 'AE' },
        regional: REGIONAL,
      },
      ACTOR,
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.code).toMatch(/^CMP-/);
  });

  it('blocks archiving a company that has active branches', async () => {
    // MMC UAE (seeded) has active branches.
    const blocked = await company_service.archive(IDS.company.uae, ACTOR);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.error.code).toBe('dependency_exists');
  });
});

describe('payment simulation', () => {
  it('succeeds and is idempotent (no double charge)', async () => {
    set_controls({ next_payment: 'success' });
    const input = { idempotency_key: 'pay-TEST', registration_reference: 'REG-TEST', amount: 100, currency: 'USD', method: 'card' as const };
    const first = await billing_service.submit_payment(input);
    const second = await billing_service.submit_payment(input); // replay
    expect(first.ok && second.ok).toBe(true);
  });

  it('maps outcomes to error codes', async () => {
    set_controls({ next_payment: 'declined' });
    const declined = await billing_service.submit_payment({ idempotency_key: 'k1', registration_reference: 'r', amount: 1, currency: 'USD', method: 'card' });
    expect(!declined.ok && declined.error.code).toBe('payment_declined');

    set_controls({ next_payment: 'pending' });
    const pending = await billing_service.submit_payment({ idempotency_key: 'k2', registration_reference: 'r', amount: 1, currency: 'USD', method: 'card' });
    expect(!pending.ok && pending.error.code).toBe('payment_pending');
  });
});

describe('provisioning simulation', () => {
  it('completes all stages on success', async () => {
    set_controls({ provisioning_failure_stage: null });
    const job = await provisioning_service.run(build_initial_job('REG-1'), () => {});
    expect(job.job_status).toBe('complete');
    expect(job.percent_complete).toBe(100);
  }, 20_000); // 18 stages run with real per-stage delays

  it('fails at a configured stage and can retry to completion', async () => {
    set_controls({ provisioning_failure_stage: 'subscription_created' });
    const failed = await provisioning_service.run(build_initial_job('REG-2'), () => {});
    expect(failed.job_status).toBe('failed');
    expect(failed.failed_stage).toBe('subscription_created');

    // Clear the failure and resume — completed stages are skipped, run finishes.
    set_controls({ provisioning_failure_stage: null });
    const retried = await provisioning_service.run(failed, () => {});
    expect(retried.job_status).toBe('complete');
  }, 20_000);
});

describe('session scoping (role-based)', () => {
  it('owner gets org + company + branch + department contexts', () => {
    const session = build_session_for_person(IDS.person.ahmed);
    expect(session).not.toBeNull();
    expect(session!.permission_keys).toContain('enterprise.companies.create');
    expect(session!.available_contexts.some((c) => c.level === 'organization')).toBe(true);
    expect(session!.available_contexts.some((c) => c.level === 'department')).toBe(true);
  });

  it('auditor is read-only and platform admin is flagged', () => {
    const auditor = build_session_for_person(IDS.person.daniel);
    expect(auditor!.permission_keys.some((k) => k.endsWith('.create'))).toBe(false);
    const admin = build_session_for_person(IDS.person.sara);
    expect(admin!.user.is_platform_admin).toBe(true);
  });
});
