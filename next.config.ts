import { withContentCollections } from '@content-collections/next';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compiler: {
    emotion: true,
  },
  experimental: {
    // inlineCss: true,
    // route.go handlers (ADR-0008). Needs Go 1.24+ for `next dev` / `next build`.
    goRoutes: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.ctfassets.net',
      },
    ],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

// Returns a Promise, so it must stay the outermost wrapper.
export default withContentCollections(nextConfig);
