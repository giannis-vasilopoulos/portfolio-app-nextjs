import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { profile } from 'content-collections';
import { profileToMarkdown } from 'lib/content/profile-markdown';

const LINK_HEADER =
  '</.well-known/api-catalog>; rel="api-catalog", </.well-known/mcp/server-card.json>; rel="mcp-server-card"';

const MARKDOWN_PATHS: ReadonlySet<string> = new Set(['/', '/about']);

export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;
  const hasMarkdown = MARKDOWN_PATHS.has(pathname);

  if (hasMarkdown && request.headers.get('accept')?.includes('text/markdown')) {
    return new NextResponse(profileToMarkdown(profile), {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Link: LINK_HEADER,
        Vary: 'Accept',
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set('Link', LINK_HEADER);

  // `next start` overwrites this on pages with its own Vary, so only a Vercel deployment can show it.
  if (hasMarkdown) response.headers.set('Vary', 'Accept');

  if (pathname === '/.well-known/api-catalog') {
    response.headers.set(
      'Content-Type',
      'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
    );
  }

  return response;
};

export const config = {
  matcher: ['/', '/about', '/api/:path*', '/.well-known/:path*'],
};
