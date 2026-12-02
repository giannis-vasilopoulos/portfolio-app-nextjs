import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from 'styles/fonts';
import 'styles/design-system.css';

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
      className={fontVariables}
    >
      <body>{children}</body>
    </html>
  );
}
