import type { TranslationKey } from './en';

// Hindi — PARTIAL demonstration dictionary. Missing keys fall back to English.
// The architecture supports full translation; extend this map to complete it.
export const HI: Partial<Record<TranslationKey, string>> = {
  'common.app_name': 'BIS ERP',
  'common.dashboard': 'डैशबोर्ड',
  'common.save': 'सहेजें',
  'common.cancel': 'रद्द करें',
  'common.next': 'आगे',
  'common.back': 'पीछे',
  'nav.dashboard': 'डैशबोर्ड',
  'nav.enterprise': 'उद्यम',
  'nav.companies': 'कंपनियाँ',
  'nav.people': 'लोग',
  'nav.settings': 'सेटिंग्स',
  'packages.title': 'अपने उद्यम के लिए उपयुक्त योजना चुनें',
  'packages.monthly': 'मासिक',
  'packages.annual': 'वार्षिक',
  'auth.sign_in': 'साइन इन करें',
  'ob.step.account': 'खाता',
  'ob.step.organization': 'संगठन',
  'ob.welcome.go_dashboard': 'डैशबोर्ड पर जाएँ',
};
