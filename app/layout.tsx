import type { Metadata, Viewport } from 'next';
import type { JSX, ReactNode } from 'react';
import { fontVariables } from 'styles/fonts';
import 'styles/design-system.css';
import { siteUrl } from 'lib/site';
import { profile } from 'content-collections';
import { getAgentTools } from 'lib/agent/tools';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { WebMcpTools } from 'components/common/web-mcp-tools/WebMcpTools';

const { name: siteName } = profile;
const agentTools = getAgentTools({ profile, caseStudies: getPublishedCaseStudies() });
// Public by design; expires 2027-05-25, renewal steps in docs/mcp-server.md.
const WEBMCP_ORIGIN_TRIAL =
  'AlfjyFVv4UIB96AD4Lob/6JFDqtrcDQqul8OnslwQh7gN3KexpXc5hIkEUMwc6X3KTWuMmkHbQYzSqgaA9IKxgkAAABYeyJvcmlnaW4iOiJodHRwczovL2dpYW5uaXMtdmFzaWxvcG91bG9zLmNvbTo0NDMiLCJmZWF0dXJlIjoiV2ViTUNQIiwiZXhwaXJ5IjoxODExMjAzMjAwfQ==';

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
        <meta
          httpEquiv="origin-trial"
          content={WEBMCP_ORIGIN_TRIAL}
        />
        <WebMcpTools tools={agentTools} />
      </body>
    </html>
  );
}
