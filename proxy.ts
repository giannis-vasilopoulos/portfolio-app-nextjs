import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { profile } from 'content-collections';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { caseStudyToMarkdown } from 'lib/content/case-study-markdown';
import { getCaseStudyPath } from 'lib/content/case-study-path';
import { profileToMarkdown } from 'lib/content/profile-markdown';

const LINK_HEADER =
  '</.well-known/api-catalog>; rel="api-catalog", </.well-known/mcp/server-card.json>; rel="mcp-server-card"';

const PROFILE_PATHS: ReadonlySet<string> = new Set(['/', '/about']);

const getMarkdown = (pathname: string): string | undefined => {
  if (PROFILE_PATHS.has(pathname)) return profileToMarkdown(profile);

  const caseStudy = getPublishedCaseStudies().find(
    ({ slug }) => getCaseStudyPath(slug) === pathname,
  );

  return caseStudy && caseStudyToMarkdown(caseStudy);
};

export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;

  const isMarkdownRequest = request.headers.get('accept')?.includes('text/markdown');
  const markdown = isMarkdownRequest && getMarkdown(pathname);

  if (markdown) {
    return new NextResponse(markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Link: LINK_HEADER,
        // The HTML answer can't carry this: Next overwrites a page's Vary, on Vercel too.
        Vary: 'Accept',
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set('Link', LINK_HEADER);

  if (pathname === '/.well-known/api-catalog') {
    response.headers.set(
      'Content-Type',
      'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
    );
  }

  return response;
};

export const config = {
  matcher: ['/', '/about', '/work/:slug', '/api/:path*', '/.well-known/:path*'],
};
