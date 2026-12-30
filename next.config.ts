import { withContentCollections } from '@content-collections/next';
import type { NextConfig } from 'next';

// React needs eval for its debug info in development only.
const devScriptSource = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';

// 'unsafe-inline' instead of nonces, which would end static pages (ADR-0016).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${devScriptSource}`,
  "style-src 'self' 'unsafe-inline'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.ctfassets.net',
      },
    ],
  },
  headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
  rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://eu-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/array/:path*',
        destination: 'https://eu-assets.i.posthog.com/array/:path*',
      },
      { source: '/ingest/:path*', destination: 'https://eu.i.posthog.com/:path*' },
    ];
  },
  // PostHog paths end in "/" (/ingest/e/); without this each event costs a 308 round trip.
  skipTrailingSlashRedirect: true,
};

// Returns a Promise, so it must stay the outermost wrapper.
export default withContentCollections(nextConfig);
