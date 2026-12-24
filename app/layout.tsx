import type { Metadata, Viewport } from 'next';
import type { JSX, ReactNode } from 'react';
import { fontVariables } from 'styles/fonts';
import 'styles/design-system.css';
import { siteUrl } from 'lib/site';
import { profile } from 'content-collections';
import { WebMcpTools } from 'components/common/web-mcp-tools/WebMcpTools';

const siteName = profile.name;
const webMcpProfile = { bio: profile.bio, since: profile.since, links: profile.links };

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { template: `%s — ${siteName}`, default: siteName },
  description: profile.headline,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName, locale: 'en_US', url: './' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f9f5ee' },
    { media: '(prefers-color-scheme: dark)', color: '#181715' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={fontVariables}
    >
      <body>
        {children}
        <WebMcpTools profile={webMcpProfile} />
      </body>
    </html>
  );
}
