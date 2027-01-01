import { profile } from 'content-collections';
import { buildLlmsTxt } from 'lib/agent/llms-txt';
import { getPublishedCaseStudies } from 'lib/content/case-studies';

export const dynamic = 'force-static';

export const GET = (): Response =>
  new Response(buildLlmsTxt(profile, getPublishedCaseStudies()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
