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

export const buildPersonJsonLd = (
  profile: Pick<Profile, 'name' | 'role' | 'headline' | 'links' | 'stack'>,
): PersonJsonLd => ({
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  description: profile.headline,
  url: profile.links.website,
  knowsAbout: profile.stack.flatMap(({ items }) => items),
  sameAs: [profile.links.github, profile.links.linkedin],
});

// Escapes every '<', so no value can close the <script> or open an HTML comment in it (Next.js JSON-LD guide).
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replaceAll('<', '\\u003c');
