// Central place for cross-cutting constants. Business naming, English only.

export const APP_NAME = 'BIS ERP';
export const API_PREFIX = '/api/v1';

// localStorage namespaces (accessed only through repositories).
export const STORAGE_KEYS = {
  onboarding_draft: 'bis.onboarding.draft',
  session: 'bis.session',
  theme: 'bis.pref.theme',
  direction: 'bis.pref.direction',
  language: 'bis.pref.language',
  active_context: 'bis.active_context',
  demo_settings: 'bis.demo.settings',
  mock_db: 'bis.mock.db',
} as const;

// Bump when the onboarding draft shape changes; migrations key off this.
export const ONBOARDING_DRAFT_VERSION = 3;

export const AUTOSAVE_DEBOUNCE_MS = 900;
export const RESEND_COUNTDOWN_SECONDS = 45;
export const RESEND_MAX_ATTEMPTS = 3;
