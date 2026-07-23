// Backend swap knobs. Empty API base => same-origin (mock worker intercepts).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

// Mock Service Worker runs unless explicitly disabled or a real API is set.
export const IS_API_MOCKING_ENABLED =
  process.env.NEXT_PUBLIC_API_MOCKING !== 'disabled' && API_BASE_URL === '';

// The demonstration control panel ships only in development, or when a public
// deployment explicitly opts in via NEXT_PUBLIC_ENABLE_DEMO_PANEL=true.
export const IS_DEMO_PANEL_ENABLED =
  process.env.NODE_ENV !== 'production' ||
  process.env.NEXT_PUBLIC_ENABLE_DEMO_PANEL === 'true';
