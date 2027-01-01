import { expect, test } from '@playwright/test';
import { z } from 'zod';
import { getSitemapPaths } from './sitemap';

// live.yml also runs this file on the live site after a release: requests only, no browser.
const SITE_URL = 'https://giannis-vasilopoulos.com';

test.use({
  userAgent:
    'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
});

const PERSON = { '@type': 'Person', name: 'Giannis Vasilopoulos' };
// What Google or schema.org readers need per type; a page with a new type adds its row here.
const REQUIRED_FIELDS: Readonly<Record<string, object>> = {
  WebSite: { name: PERSON.name, author: PERSON },
  ProfilePage: { mainEntity: PERSON },
  CreativeWork: {
    name: expect.any(String),
    description: expect.any(String),
    author: PERSON,
  },
};

// The entities React writes, so lengths and URLs are measured as a reader gets them.
const ENTITIES: Readonly<Record<string, string>> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
};

const getMetaTags = (html: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    [...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)"/g)].map(
      ([, name = '', content = '']) => [
        name,
        content.replaceAll(/&[^;\s]+;/g, (entity) => ENTITIES[entity] ?? entity),
      ],
    ),
  );

const jsonLdSchema = z.looseObject({ '@type': z.string() });

const getJsonLd = (html: string): readonly z.infer<typeof jsonLdSchema>[] =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(
    ([, json = '']) => jsonLdSchema.parse(JSON.parse(json)),
  );

test('every page has a complete social preview', async ({ request }) => {
  for (const path of await getSitemapPaths(request)) {
    // oxlint-disable-next-line no-await-in-loop -- one page after the other, so a failure names its page
    await test.step(path, async () => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const meta = getMetaTags(await response.text());

      expect(meta['og:title']).toContain(PERSON.name);
      // LinkedIn warns below 100 characters, Vercel's preview names 200 as the maximum.
      expect(meta['og:description']).toMatch(/^.{100,200}$/);
      expect(new URL(meta['og:url'] ?? '').href).toBe(new URL(path, SITE_URL).href);
      expect(meta['twitter:card']).toBe('summary_large_image');
      expect(meta['twitter:image']).toBe(meta['og:image']);
      expect(meta['og:image:alt']).toBe(
        'Giannis Vasilopoulos — Lead Frontend Engineer · Frontend Architecture',
      );

      const { origin, pathname, search } = new URL(meta['og:image'] ?? '');
      expect(origin).toBe(SITE_URL);
      const image = await request.get(`${pathname}${search}`);
      expect(image.status()).toBe(200);
      expect(image.headers()['content-type']).toBe('image/png');
      // A PNG keeps its width and height in bytes 16 to 23.
      const bytes = await image.body();
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    });
  }
});

test('every page has structured data with the fields its type needs', async ({ request }) => {
  for (const path of await getSitemapPaths(request)) {
    // oxlint-disable-next-line no-await-in-loop -- one page after the other, so a failure names its page
    await test.step(path, async () => {
      const blocks = getJsonLd(await (await request.get(path)).text());
      expect(blocks).not.toHaveLength(0);

      for (const block of blocks) {
        const type = block['@type'];
        expect(Object.keys(REQUIRED_FIELDS)).toContain(type);
        expect(block).toMatchObject({
          '@context': 'https://schema.org',
          ...REQUIRED_FIELDS[type],
        });
      }
    });
  }
});
