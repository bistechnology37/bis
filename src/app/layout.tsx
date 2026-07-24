import type { Metadata } from 'next';
import {
  IBM_Plex_Sans,
  IBM_Plex_Mono,
  Noto_Sans_Arabic,
  Roboto_Condensed,
} from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/app_providers';
import { ThemeInitScript } from '@/components/providers/theme_init_script';

// Token font stacks are self-hosted through next/font and bridged to the
// token family names in globals.css. Arabic loads for the RTL font swap.
const plex_sans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plex_mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

const noto_arabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-arabic',
  display: 'swap',
});

// Approved kit display/control face — used for headings, buttons, nav, tabs
// and table headers via the --font-family-heading bridge in globals.css.
const roboto_condensed = Roboto_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-roboto-condensed',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'BIS ERP — Enterprise Platform',
    template: '%s · BIS ERP',
  },
  description:
    'BIS ERP — a multi-tenant enterprise resource planning platform. Frontend demonstration with mock data.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      dir="ltr"
      data-theme="light"
      suppressHydrationWarning
      className={`${plex_sans.variable} ${plex_mono.variable} ${noto_arabic.variable} ${roboto_condensed.variable} h-full`}
    >
      <head>
        <ThemeInitScript />
      </head>
      <body className="min-h-full antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
