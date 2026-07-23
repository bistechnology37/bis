import type { OnboardingDraft, OnboardingDraftPatch, OnboardingStep, Result, StepState } from '@/types';
import { fail, ok, service_error } from '@/types';
import { STORAGE_KEYS, ONBOARDING_DRAFT_VERSION } from '@/config/constants';
import { ONBOARDING_STEP_ORDER } from '@/types';
import { generate_reference, generate_uuid } from '@/lib/ids';
import { simulate_latency, get_controls } from '@/mock/controls';

// The onboarding draft is a single versioned document persisted to
// localStorage. It NEVER stores passwords, card details or tokens.
function empty_step_states(): Record<OnboardingStep, StepState> {
  return ONBOARDING_STEP_ORDER.reduce(
    (acc, step) => ({ ...acc, [step]: 'not_started' }),
    {} as Record<OnboardingStep, StepState>,
  );
}

export function create_empty_draft(): OnboardingDraft {
  const now = new Date().toISOString();
  return {
    id: generate_uuid(),
    version: ONBOARDING_DRAFT_VERSION,
    reference: generate_reference('REG'),
    current_step: 'package',
    step_states: empty_step_states(),
    package_id: null,
    billing_cycle: 'annual',
    currency: 'USD',
    account: {},
    organization: {},
    company: {},
    regional: {},
    billing: {},
    is_email_verified: false,
    created_at: now,
    updated_at: now,
  };
}

// Forward-migrate older draft shapes to the current version.
function migrate(draft: OnboardingDraft): OnboardingDraft {
  if (draft.version === ONBOARDING_DRAFT_VERSION) return draft;
  const base = create_empty_draft();
  return {
    ...base,
    ...draft,
    step_states: { ...base.step_states, ...draft.step_states },
    version: ONBOARDING_DRAFT_VERSION,
  };
}

function read(): OnboardingDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.onboarding_draft);
    if (!raw) return null;
    return migrate(JSON.parse(raw) as OnboardingDraft);
  } catch {
    return null;
  }
}

function write(draft: OnboardingDraft): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.onboarding_draft, JSON.stringify(draft));
}

export const onboarding_service = {
  async load(): Promise<OnboardingDraft | null> {
    await simulate_latency(0.4);
    return read();
  },

  async load_or_create(): Promise<OnboardingDraft> {
    await simulate_latency(0.4);
    const existing = read();
    if (existing) return existing;
    const draft = create_empty_draft();
    write(draft);
    return draft;
  },

  // Merge a partial patch into the draft, honouring the save-failure knob.
  async save(patch: OnboardingDraftPatch): Promise<Result<OnboardingDraft>> {
    await simulate_latency(0.5);
    const controls = get_controls();
    if (controls.force_save_failure || controls.is_offline) {
      return fail(
        service_error(
          controls.is_offline ? 'offline' : 'network_error',
          controls.is_offline
            ? 'You are offline. Your changes are kept locally and will sync when reconnected.'
            : 'We could not save your progress. Please retry.',
        ),
      );
    }
    const current = read() ?? create_empty_draft();
    const next: OnboardingDraft = {
      ...current,
      ...patch,
      step_states: { ...current.step_states, ...(patch.step_states ?? {}) },
      account: { ...current.account, ...(patch.account ?? {}) },
      organization: { ...current.organization, ...(patch.organization ?? {}) },
      company: { ...current.company, ...(patch.company ?? {}) },
      regional: { ...current.regional, ...(patch.regional ?? {}) },
      billing: { ...current.billing, ...(patch.billing ?? {}) },
      updated_at: new Date().toISOString(),
    };
    write(next);
    return ok(next);
  },

  async set_step_state(step: OnboardingStep, state: StepState): Promise<OnboardingDraft> {
    const current = read() ?? create_empty_draft();
    const next = { ...current, step_states: { ...current.step_states, [step]: state } };
    write(next);
    return next;
  },

  clear(): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(STORAGE_KEYS.onboarding_draft);
  },
};
