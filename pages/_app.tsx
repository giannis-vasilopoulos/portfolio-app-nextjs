import { useEffect, type JSX } from 'react';
import type { AppProps } from 'next/app';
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
                summary:
                  'Giannis Vasilopoulos is a Senior Frontend Engineer with specialized expertise in React, TypeScript, and modern web technologies. Comfortable across the full JS stack — including Node.js, REST APIs, and GraphQL — he is dedicated to architecting high-performance, accessible, and visually compelling user interfaces while maintaining best practices in code quality and user experience design.',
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
              return {
                website: 'https://giannis-vasilopoulos.com/',
                linkedin: 'https://www.linkedin.com/in/giannisvasilopoulos/',
                github: 'https://github.com/giannis-vasilopoulos',
              };
            },
          },
        ],
      });
    }
  }, []);

  return <Component {...pageProps} />;
}

export default PortfolioApp;
