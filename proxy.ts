import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { profile } from 'content-collections';
import { profileToMarkdown } from 'lib/content/profile-markdown';

export const proxy = (request: NextRequest): NextResponse => {
  const acceptHeader = request.headers.get('accept');
  const linkHeader =
    '</.well-known/api-catalog>; rel="api-catalog", </.well-known/agent-skills/index.json>; rel="agent-skills", </.well-known/mcp/server-card.json>; rel="mcp-server-card"';

  if (acceptHeader && acceptHeader.includes('text/markdown') && request.nextUrl.pathname === '/') {
    const markdownContent = profileToMarkdown(profile);

    return new NextResponse(markdownContent, {
      headers: {
        'Content-Type': 'text/markdown',
        'x-markdown-tokens': 'true',
        Link: linkHeader,
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set('Link', linkHeader);

  if (request.nextUrl.pathname === '/.well-known/api-catalog') {
    response.headers.set('Content-Type', 'application/linkset+json');
  }

  return response;
};

export const config = {
  matcher: ['/', '/api/:path*', '/.well-known/:path*'],
};
