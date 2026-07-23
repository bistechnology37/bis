import { STORAGE_KEYS } from '@/config/constants';
import type { PaymentOutcome, ProvisioningStageKey, VerificationOutcome } from '@/types';

// ============================================================
// Presenter-controlled knobs for the mock layer. Services read these;
// the demo panel writes them. Kept as a module singleton (mirrored to
// localStorage) so any service can consult it without prop drilling.
// ============================================================

export interface MockControls {
  latency_ms: number;
  error_rate: number; // 0..1 chance a mutating call fails with network_error
  is_offline: boolean;
  force_save_failure: boolean;
  next_verification: VerificationOutcome;
  next_payment: PaymentOutcome;
  provisioning_failure_stage: ProvisioningStageKey | null;
  provisioning_speed: 'normal' | 'slow';
}

export const DEFAULT_CONTROLS: MockControls = {
  latency_ms: 450,
  error_rate: 0,
  is_offline: false,
  force_save_failure: false,
  next_verification: 'success',
  next_payment: 'success',
  provisioning_failure_stage: null,
  provisioning_speed: 'normal',
};

let CONTROLS: MockControls = { ...DEFAULT_CONTROLS };
let is_loaded = false;

function load_once() {
  if (is_loaded || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.demo_settings);
    if (raw) CONTROLS = { ...DEFAULT_CONTROLS, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt demo settings */
  }
  is_loaded = true;
}

export function get_controls(): MockControls {
  load_once();
  return CONTROLS;
}

export function set_controls(patch: Partial<MockControls>): MockControls {
  load_once();
  CONTROLS = { ...CONTROLS, ...patch };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEYS.demo_settings, JSON.stringify(CONTROLS));
    } catch {
      /* storage unavailable */
    }
  }
  return CONTROLS;
}

export function reset_controls(): MockControls {
  return set_controls({ ...DEFAULT_CONTROLS });
}

// Shared latency + error simulation used by every mock service call.
export async function simulate_latency(multiplier = 1): Promise<void> {
  const { latency_ms } = get_controls();
  const jitter = latency_ms * 0.4 * Math.random();
  await new Promise((resolve) => setTimeout(resolve, (latency_ms + jitter) * multiplier));
}

export function should_inject_error(): boolean {
  const { error_rate, is_offline } = get_controls();
  if (is_offline) return true;
  return error_rate > 0 && Math.random() < error_rate;
}
