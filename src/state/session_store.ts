'use client';

import { create } from 'zustand';
import type { BusinessContext, Session } from '@/types';
import { STORAGE_KEYS } from '@/config/constants';
import { apply_context, build_session_for_person } from '@/services/session_service';
import { IDS } from '@/mock/seed';

interface SessionState {
  session: Session | null;
  is_ready: boolean;
  // Sign in as a seeded demo person (client-presentation convenience).
  sign_in_as: (person_id: string) => void;
  sign_out: () => void;
  switch_context: (context: BusinessContext) => void;
  restore: () => void;
}

function persist_active(person_id: string, context_key: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.session,
      JSON.stringify({ person_id, context_key }),
    );
  } catch {
    /* ignore */
  }
}

function context_key(ctx: BusinessContext): string {
  return `${ctx.level}:${ctx.department_id ?? ctx.branch_id ?? ctx.company_id ?? ctx.organization_id}`;
}

export const use_session_store = create<SessionState>((set, get) => ({
  session: null,
  is_ready: false,

  sign_in_as: (person_id) => {
    const session = build_session_for_person(person_id);
    if (!session) return;
    persist_active(person_id, context_key(session.active_context));
    set({ session, is_ready: true });
  },

  sign_out: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.session);
      } catch {
        /* ignore */
      }
    }
    set({ session: null });
  },

  switch_context: (context) => {
    const current = get().session;
    if (!current) return;
    const next = apply_context(current, context);
    persist_active(current.user.person_id, context_key(context));
    set({ session: next });
  },

  // Restore the last demo user on load; default to the Organization Owner.
  restore: () => {
    let person_id = IDS.person.ahmed;
    let restore_context_key: string | null = null;
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEYS.session);
        if (raw) {
          const parsed = JSON.parse(raw);
          person_id = parsed.person_id ?? person_id;
          restore_context_key = parsed.context_key ?? null;
        }
      } catch {
        /* ignore */
      }
    }
    const session = build_session_for_person(person_id);
    if (session && restore_context_key) {
      const match = session.available_contexts.find((c) => context_key(c) === restore_context_key);
      if (match) session.active_context = apply_context(session, match).active_context;
    }
    set({ session, is_ready: true });
  },
}));
