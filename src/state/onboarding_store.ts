'use client';

import { create } from 'zustand';
import type { OnboardingDraft, OnboardingDraftPatch, OnboardingStep, StepState } from '@/types';
import { onboarding_service, create_empty_draft } from '@/services/onboarding_service';
import { AUTOSAVE_DEBOUNCE_MS } from '@/config/constants';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface OnboardingState {
  draft: OnboardingDraft | null;
  is_loading: boolean;
  save_status: SaveStatus;
  load: () => Promise<void>;
  // Merge a patch locally (optimistic) then debounce-persist it.
  patch: (partial: OnboardingDraftPatch, options?: { immediate?: boolean }) => void;
  mark_step: (step: OnboardingStep, state: StepState) => void;
  go_to_step: (step: OnboardingStep) => void;
  reset: () => void;
}

let autosave_timer: ReturnType<typeof setTimeout> | null = null;

function merge(draft: OnboardingDraft, partial: OnboardingDraftPatch): OnboardingDraft {
  return {
    ...draft,
    ...partial,
    step_states: { ...draft.step_states, ...(partial.step_states ?? {}) },
    account: { ...draft.account, ...(partial.account ?? {}) },
    organization: { ...draft.organization, ...(partial.organization ?? {}) },
    company: { ...draft.company, ...(partial.company ?? {}) },
    regional: { ...draft.regional, ...(partial.regional ?? {}) },
    billing: { ...draft.billing, ...(partial.billing ?? {}) },
    updated_at: new Date().toISOString(),
  };
}

export const use_onboarding_store = create<OnboardingState>((set, get) => ({
  draft: null,
  is_loading: true,
  save_status: 'idle',

  load: async () => {
    set({ is_loading: true });
    const draft = await onboarding_service.load_or_create();
    set({ draft, is_loading: false });
  },

  patch: (partial, options) => {
    const current = get().draft ?? create_empty_draft();
    const next = merge(current, partial);
    set({ draft: next, save_status: 'saving' });

    const persist = async () => {
      const result = await onboarding_service.save(next);
      set({ save_status: result.ok ? 'saved' : 'error' });
    };

    if (autosave_timer) clearTimeout(autosave_timer);
    if (options?.immediate) {
      void persist();
    } else {
      autosave_timer = setTimeout(persist, AUTOSAVE_DEBOUNCE_MS);
    }
  },

  mark_step: (step, state) => {
    get().patch({ step_states: { [step]: state } as Partial<OnboardingDraft['step_states']> }, { immediate: true });
  },

  go_to_step: (step) => {
    get().patch({ current_step: step }, { immediate: true });
  },

  reset: () => {
    onboarding_service.clear();
    set({ draft: create_empty_draft(), save_status: 'idle' });
  },
}));
