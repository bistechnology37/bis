'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { DICTIONARIES, EN, is_rtl_locale, type LocaleCode, type TranslationKey } from './dictionaries';

type Interpolations = Record<string, string | number>;

interface I18nContextValue {
  locale: LocaleCode;
  direction: 'ltr' | 'rtl';
  t: (key: TranslationKey, vars?: Interpolations) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function interpolate(template: string, vars?: Interpolations): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name) =>
    name in vars ? String(vars[name]) : `{${name}}`,
  );
}

export function I18nProvider({
  locale,
  direction,
  children,
}: {
  locale: LocaleCode;
  direction: 'ltr' | 'rtl';
  children: ReactNode;
}) {
  const t = useCallback(
    (key: TranslationKey, vars?: Interpolations): string => {
      const dict = DICTIONARIES[locale];
      const value = dict?.[key] ?? EN[key] ?? key;
      return interpolate(value, vars);
    },
    [locale],
  );

  const value = useMemo<I18nContextValue>(() => ({ locale, direction, t }), [locale, direction, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Safe fallback so components can render outside a provider (tests/storybook).
    return {
      locale: 'en',
      direction: 'ltr',
      t: (key: TranslationKey, vars?: Interpolations) => interpolate(EN[key] ?? key, vars),
    };
  }
  return ctx;
}

export { is_rtl_locale };
export type { LocaleCode, TranslationKey };
