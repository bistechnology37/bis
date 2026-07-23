'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { FlaskConical, X, RotateCcw } from 'lucide-react';
import { use_demo_store, DEMO_USERS } from '@/state/demo_store';
import { use_session_store } from '@/state/session_store';
import { use_theme_store } from '@/state/theme_store';
import { LANGUAGES } from '@/config/reference_data';
import type { LocaleCode } from '@/localization/dictionaries';
import type { PaymentOutcome, ProvisioningStageKey, VerificationOutcome } from '@/types';
import { cn } from '@/lib/cn';

const VERIFICATION_OPTIONS: VerificationOutcome[] = [
  'success', 'expired', 'invalid', 'already_used', 'wrong_account', 'rate_limited',
];
const PAYMENT_OPTIONS: PaymentOutcome[] = [
  'success', 'pending', 'unknown', 'declined', 'cancelled', 'network_error', 'success_activation_delayed',
];
const PROVISIONING_STAGES: (ProvisioningStageKey | 'none')[] = [
  'none', 'tenant_created', 'company_created', 'owner_assigned', 'subscription_created',
  'licenses_created', 'tenant_activated',
];

const ONBOARDING_JUMP: { label: string; href: string }[] = [
  { label: 'Package selection', href: '/packages' },
  { label: 'Sign up', href: '/signup' },
  { label: 'Verify (pending)', href: '/verify_email/pending' },
  { label: 'Organization', href: '/onboarding/organization' },
  { label: 'Localization', href: '/onboarding/localization' },
  { label: 'Review', href: '/onboarding/review' },
  { label: 'Payment', href: '/onboarding/payment' },
  { label: 'Provisioning', href: '/onboarding/provisioning' },
  { label: 'Welcome', href: '/onboarding/welcome' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-stroke-subtle py-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-fg-tertiary">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mb-2 flex items-center justify-between gap-3 text-sm text-fg-secondary">
      <span>{label}</span>
      {children}
    </label>
  );
}

const SELECT_CLASS =
  'h-8 min-w-0 max-w-[190px] rounded-md border border-input-border bg-input px-2 text-sm text-input-text focus-visible:outline-none';

export function DemoPanel() {
  const is_open = use_demo_store((s) => s.is_panel_open);
  const toggle = use_demo_store((s) => s.toggle_panel);
  const set_open = use_demo_store((s) => s.set_panel_open);
  const controls = use_demo_store((s) => s.controls);
  const set_control = use_demo_store((s) => s.set_control);
  const reset_controls = use_demo_store((s) => s.reset_controls);
  const reset_data = use_demo_store((s) => s.reset_data);

  const sign_in_as = use_session_store((s) => s.sign_in_as);
  const session = use_session_store((s) => s.session);

  const theme = use_theme_store((s) => s.theme);
  const set_theme = use_theme_store((s) => s.set_theme);
  const language = use_theme_store((s) => s.language);
  const set_language = use_theme_store((s) => s.set_language);
  const direction = use_theme_store((s) => s.direction);
  const set_direction = use_theme_store((s) => s.set_direction);

  const [mounted, set_mounted] = useState(false);
  useEffect(() => set_mounted(true), []);

  useEffect(() => {
    function on_key(e: KeyboardEvent) {
      if (e.key === 'Escape' && is_open) set_open(false);
    }
    window.addEventListener('keydown', on_key);
    return () => window.removeEventListener('keydown', on_key);
  }, [is_open, set_open]);

  if (!mounted) return null;

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={is_open}
        aria-label="Toggle demonstration controls"
        className="fixed bottom-4 start-4 z-[1500] inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent px-3.5 py-2 text-sm font-medium text-on-accent shadow-e3 transition-transform hover:scale-[1.03]"
      >
        <FlaskConical className="size-4" aria-hidden />
        Demo
      </button>

      {is_open ? (
        <div
          role="dialog"
          aria-label="Demonstration controls"
          className="scrollbar-thin fixed bottom-0 start-0 top-0 z-[1550] flex w-[min(94vw,340px)] flex-col overflow-y-auto border-e border-stroke bg-surface-overlay shadow-e4"
        >
          <div className="sticky top-0 flex items-center justify-between border-b border-stroke bg-surface-overlay px-4 py-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="size-4 text-accent-text" aria-hidden />
              <span className="font-semibold text-fg">Demo controls</span>
            </div>
            <button
              type="button"
              onClick={() => set_open(false)}
              aria-label="Close demo controls"
              className="rounded-sm p-1 text-fg-tertiary hover:text-fg"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="px-4 pb-6">
            <Section title="Presenter identity">
              <Row label="Sign in as">
                <select
                  className={SELECT_CLASS}
                  value={session?.user.person_id ?? ''}
                  onChange={(e) => sign_in_as(e.target.value)}
                >
                  {DEMO_USERS.map((u) => (
                    <option key={u.person_id} value={u.person_id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </Row>
              {session ? (
                <p className="text-xs text-fg-tertiary">{session.primary_role_name}</p>
              ) : null}
            </Section>

            <Section title="Appearance">
              <Row label="Theme">
                <select className={SELECT_CLASS} value={theme} onChange={(e) => set_theme(e.target.value as 'light' | 'dark')}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </Row>
              <Row label="Language">
                <select className={SELECT_CLASS} value={language} onChange={(e) => set_language(e.target.value as LocaleCode)}>
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} {l.is_fully_translated ? '' : '(partial)'}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label="Direction">
                <select className={SELECT_CLASS} value={direction} onChange={(e) => set_direction(e.target.value as 'ltr' | 'rtl')}>
                  <option value="ltr">LTR</option>
                  <option value="rtl">RTL</option>
                </select>
              </Row>
            </Section>

            <Section title="Mock backend">
              <Row label={`Latency (${controls.latency_ms}ms)`}>
                <input
                  type="range"
                  min={0}
                  max={2500}
                  step={50}
                  value={controls.latency_ms}
                  onChange={(e) => set_control('latency_ms', Number(e.target.value))}
                  className="w-[150px] accent-[var(--accent-default)]"
                />
              </Row>
              <Row label="Offline mode">
                <input
                  type="checkbox"
                  checked={controls.is_offline}
                  onChange={(e) => set_control('is_offline', e.target.checked)}
                  className="size-4 accent-[var(--accent-default)]"
                />
              </Row>
              <Row label="Force save failure">
                <input
                  type="checkbox"
                  checked={controls.force_save_failure}
                  onChange={(e) => set_control('force_save_failure', e.target.checked)}
                  className="size-4 accent-[var(--accent-default)]"
                />
              </Row>
            </Section>

            <Section title="Onboarding outcomes">
              <Row label="Next verification">
                <select
                  className={SELECT_CLASS}
                  value={controls.next_verification}
                  onChange={(e) => set_control('next_verification', e.target.value as VerificationOutcome)}
                >
                  {VERIFICATION_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Row>
              <Row label="Next payment">
                <select
                  className={SELECT_CLASS}
                  value={controls.next_payment}
                  onChange={(e) => set_control('next_payment', e.target.value as PaymentOutcome)}
                >
                  {PAYMENT_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Row>
              <Row label="Provisioning fails at">
                <select
                  className={SELECT_CLASS}
                  value={controls.provisioning_failure_stage ?? 'none'}
                  onChange={(e) =>
                    set_control(
                      'provisioning_failure_stage',
                      e.target.value === 'none' ? null : (e.target.value as ProvisioningStageKey),
                    )
                  }
                >
                  {PROVISIONING_STAGES.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Row>
              <Row label="Provisioning speed">
                <select
                  className={SELECT_CLASS}
                  value={controls.provisioning_speed}
                  onChange={(e) => set_control('provisioning_speed', e.target.value as 'normal' | 'slow')}
                >
                  <option value="normal">Normal</option>
                  <option value="slow">Slow</option>
                </select>
              </Row>
            </Section>

            <Section title="Jump to onboarding state">
              <div className="flex flex-wrap gap-1.5">
                {ONBOARDING_JUMP.map((j) => (
                  <Link
                    key={j.href}
                    href={j.href}
                    onClick={() => set_open(false)}
                    className="rounded-md border border-stroke bg-surface px-2 py-1 text-xs text-fg-secondary hover:bg-surface-hover"
                  >
                    {j.label}
                  </Link>
                ))}
              </div>
            </Section>

            <Section title="Reset">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={reset_controls}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-stroke bg-surface px-3 py-1.5 text-sm text-fg hover:bg-surface-hover"
                >
                  <RotateCcw className="size-3.5" aria-hidden /> Reset controls
                </button>
                <button
                  type="button"
                  onClick={reset_data}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-danger-border bg-danger-subtle px-3 py-1.5 text-sm text-danger-text hover:bg-danger-subtle"
                >
                  <RotateCcw className="size-3.5" aria-hidden /> Reset all mock data
                </button>
              </div>
            </Section>

            <p className="mt-3 text-xs text-fg-tertiary">
              Development-only. Hidden in production unless explicitly enabled.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
