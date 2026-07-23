import { EN, type TranslationKey } from './en';
import { AR } from './ar';
import { HI } from './hi';
import { UR } from './ur';

export type LocaleCode = 'en' | 'ar' | 'hi' | 'ur';

export const DICTIONARIES: Record<LocaleCode, Partial<Record<TranslationKey, string>>> = {
  en: EN,
  ar: AR,
  hi: HI,
  ur: UR,
};

export const RTL_LOCALES: LocaleCode[] = ['ar', 'ur'];

export function is_rtl_locale(locale: LocaleCode): boolean {
  return RTL_LOCALES.includes(locale);
}

export type { TranslationKey };
export { EN };
