import type { MetadataRoute } from 'next';
import { siteUrl } from 'lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Search engines and AI search/answer bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot,
      // Claude-User, PerplexityBot, ...) may crawl everything.
      {
        userAgent: '*',
        allow: '/',
        other: { 'Content-Signal': 'search=yes, ai-input=yes, ai-train=no' },
      },
      // AI training crawlers stay blocked.
      {
        userAgent: [
          'GPTBot',
          'ClaudeBot',
          'Google-Extended',
          'Applebot-Extended',
          'CCBot',
          'Meta-ExternalAgent',
        ],
        disallow: '/',
      },
    ],
    sitemap: new URL('/sitemap.xml', siteUrl).href,
  };
}
