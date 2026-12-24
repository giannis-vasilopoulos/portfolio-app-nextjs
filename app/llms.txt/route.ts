import { profile } from 'content-collections';
import { buildLlmsTxt } from 'lib/agent/llms-txt';

export const dynamic = 'force-static';

export const GET = (): Response =>
  new Response(buildLlmsTxt(profile), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
