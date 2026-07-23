import type { TranslationKey } from './en';

// Urdu — PARTIAL demonstration dictionary (RTL). Missing keys fall back to English.
export const UR: Partial<Record<TranslationKey, string>> = {
  'common.app_name': 'BIS ERP',
  'common.dashboard': 'ڈیش بورڈ',
  'common.save': 'محفوظ کریں',
  'common.cancel': 'منسوخ کریں',
  'common.next': 'اگلا',
  'common.back': 'پیچھے',
  'nav.dashboard': 'ڈیش بورڈ',
  'nav.enterprise': 'ادارہ',
  'nav.companies': 'کمپنیاں',
  'nav.people': 'لوگ',
  'nav.settings': 'ترتیبات',
  'packages.title': 'اپنے ادارے کے لیے موزوں پلان منتخب کریں',
  'packages.monthly': 'ماہانہ',
  'packages.annual': 'سالانہ',
  'auth.sign_in': 'سائن ان کریں',
  'ob.step.account': 'اکاؤنٹ',
  'ob.step.organization': 'تنظیم',
  'ob.welcome.go_dashboard': 'ڈیش بورڈ پر جائیں',
};
