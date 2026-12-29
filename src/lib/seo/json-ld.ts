import type { Profile } from 'content-collections';

interface PersonJsonLd {
  readonly '@type': 'Person';
  readonly name: string;
  readonly jobTitle: string;
  readonly description: string;
  readonly url: string;
  readonly knowsAbout: readonly string[];
  readonly sameAs: readonly string[];
}

export const buildPersonJsonLd = ({
  name,
  role,
  headline,
  links: { website, github, linkedin },
  stack,
}: Pick<Profile, 'name' | 'role' | 'headline' | 'links' | 'stack'>): PersonJsonLd => ({
  '@type': 'Person',
  name,
  jobTitle: role,
  description: headline,
  url: website,
  knowsAbout: stack.flatMap(({ items }) => items),
  sameAs: [github, linkedin],
});

// Escapes every '<', so no value can close the <script> or open an HTML comment in it (Next.js JSON-LD guide).
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replaceAll('<', '\\u003c');
