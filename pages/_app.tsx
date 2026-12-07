import { useEffect, type JSX } from 'react';
import type { AppProps } from 'next/app';
import { profile } from 'content-collections';
import { formatBio } from 'lib/content/profileMarkdown';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'styles/globals.css';

function PortfolioApp({ Component, pageProps }: AppProps): JSX.Element {
  useEffect(() => {
    if (
      typeof globalThis !== 'undefined' &&
      'navigator' in globalThis &&
      globalThis.navigator.modelContext
    ) {
      globalThis.navigator.modelContext.provideContext({
        tools: [
          {
            name: 'get_portfolio_summary',
            description:
              "Retrieve a comprehensive summary of Giannis's professional portfolio, technical expertise, and core competencies",
            inputSchema: {
              type: 'object',
              properties: {},
            },
            execute: async () => {
              return {
                summary: formatBio(profile),
              };
            },
          },
          {
            name: 'get_contact_links',
            description:
              'Access professional contact information and social media profiles for connecting with Giannis',
            inputSchema: {
              type: 'object',
              properties: {},
            },
            execute: async () => {
              return profile.links;
            },
          },
        ],
      });
    }
  }, []);

  return <Component {...pageProps} />;
}

export default PortfolioApp;
