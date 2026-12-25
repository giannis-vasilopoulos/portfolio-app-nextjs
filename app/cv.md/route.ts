import { profile } from 'content-collections';
import { profileToMarkdown } from 'lib/content/profile-markdown';

export const dynamic = 'force-static';

export const GET = (): Response =>
  new Response(profileToMarkdown(profile), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
