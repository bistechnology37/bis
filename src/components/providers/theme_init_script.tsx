import { STORAGE_KEYS } from '@/config/constants';

// Injected into <head> so the theme + direction are applied before first
// paint — prevents a flash of the wrong theme/direction on load.
// NOTE: dark theme is temporarily disabled — the newly approved BIS Full UI Kit
// does not include an approved dark palette. We force light here and hide the
// dark-theme controls; the dark tokens remain in tokens.css for re-enablement.
const SCRIPT = `
(function () {
  try {
    var dir = localStorage.getItem('${STORAGE_KEYS.direction}') || 'ltr';
    var lang = localStorage.getItem('${STORAGE_KEYS.language}') || 'en';
    var el = document.documentElement;
    el.setAttribute('data-theme', 'light');
    el.setAttribute('dir', dir);
    el.setAttribute('lang', lang);
  } catch (e) {}
})();
`;

export function ThemeInitScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} suppressHydrationWarning />;
}
