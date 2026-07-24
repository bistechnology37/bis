import type { Metadata } from 'next';
import { Inter, IBM_Plex_Mono, Noto_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/app_providers';
import { ThemeInitScript } from '@/components/providers/theme_init_script';

// Inter is the primary UI typeface (body + headings/controls), self-hosted via
// next/font and bridged to the token family names in globals.css. IBM Plex Mono
// stays for numeric/code; Noto Sans Arabic loads for the RTL font swap.
const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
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
      className={`${inter.variable} ${plex_mono.variable} ${noto_arabic.variable} h-full`}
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
