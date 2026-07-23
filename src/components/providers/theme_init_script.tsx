import { STORAGE_KEYS } from '@/config/constants';

// Injected into <head> so the theme + direction are applied before first
// paint — prevents a flash of the wrong theme/direction on load.
const SCRIPT = `
(function () {
  try {
    var theme = localStorage.getItem('${STORAGE_KEYS.theme}');
    if (!theme) {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    var dir = localStorage.getItem('${STORAGE_KEYS.direction}') || 'ltr';
    var lang = localStorage.getItem('${STORAGE_KEYS.language}') || 'en';
    var el = document.documentElement;
    el.setAttribute('data-theme', theme);
    el.setAttribute('dir', dir);
    el.setAttribute('lang', lang);
  } catch (e) {}
})();
`;

export function ThemeInitScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} suppressHydrationWarning />;
}
