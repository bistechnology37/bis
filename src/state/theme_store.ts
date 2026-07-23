'use client';

import { create } from 'zustand';
import { STORAGE_KEYS } from '@/config/constants';
import { type LocaleCode, is_rtl_locale } from '@/localization/dictionaries';

export type ThemeMode = 'light' | 'dark';
export type Direction = 'ltr' | 'rtl';

interface ThemeState {
  theme: ThemeMode;
  direction: Direction;
  language: LocaleCode;
  // True once we've synced from the DOM (set by ThemeInitScript) on mount.
  is_hydrated: boolean;
  set_theme: (theme: ThemeMode) => void;
  toggle_theme: () => void;
  set_direction: (direction: Direction) => void;
  set_language: (language: LocaleCode) => void;
  hydrate_from_dom: () => void;
}

function apply_to_dom(attr: string, value: string) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute(attr, value);
}

function persist(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export const use_theme_store = create<ThemeState>((set, get) => ({
  theme: 'light',
  direction: 'ltr',
  language: 'en',
  is_hydrated: false,

  set_theme: (theme) => {
    apply_to_dom('data-theme', theme);
    persist(STORAGE_KEYS.theme, theme);
    set({ theme });
  },

  toggle_theme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().set_theme(next);
  },

  set_direction: (direction) => {
    apply_to_dom('dir', direction);
    persist(STORAGE_KEYS.direction, direction);
    set({ direction });
  },

  // Selecting a language also switches direction to match the locale, so
  // Arabic/Urdu mirror the whole layout automatically.
  set_language: (language) => {
    const direction: Direction = is_rtl_locale(language) ? 'rtl' : 'ltr';
    apply_to_dom('lang', language);
    apply_to_dom('dir', direction);
    persist(STORAGE_KEYS.language, language);
    persist(STORAGE_KEYS.direction, direction);
    set({ language, direction });
  },

  hydrate_from_dom: () => {
    if (typeof document === 'undefined') return;
    const el = document.documentElement;
    set({
      theme: (el.getAttribute('data-theme') as ThemeMode) ?? 'light',
      direction: (el.getAttribute('dir') as Direction) ?? 'ltr',
      language: (el.getAttribute('lang') as LocaleCode) ?? 'en',
      is_hydrated: true,
    });
  },
}));
