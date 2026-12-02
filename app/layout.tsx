import type { Metadata } from 'next';
import { Bricolage_Grotesque, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import 'styles/design-system.css';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-bricolage',
});
const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
});
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-plex-mono',
  // Labels and captions only, never the LCP element: don't compete with it for bandwidth.
  preload: false,
});

const siteName = 'Giannis Vasilopoulos';

export const metadata: Metadata = {
  metadataBase: new URL('https://giannis-vasilopoulos.com'),
  title: { template: `%s — ${siteName}`, default: siteName },
  description:
    'Senior Frontend Engineer building fast, accessible interfaces with React, TypeScript and Next.js.',
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName, locale: 'en_US', url: './' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
