import type { CaseStudy, Profile } from 'content-collections';
import { getCaseStudyPath } from 'lib/content/case-study-path';
import { siteUrl } from 'lib/site';

interface PersonJsonLd {
  readonly '@type': 'Person';
  readonly name: string;
  readonly jobTitle: string;
  readonly description: string;
  readonly url: string;
  readonly knowsAbout: readonly string[];
  readonly sameAs: readonly string[];
}

interface CaseStudyJsonLd {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'CreativeWork';
  readonly name: string;
  readonly description: string;
  readonly url: string;
  readonly dateCreated: string;
  readonly keywords: readonly string[];
  readonly author: PersonJsonLd;
}

type PersonFields = Pick<Profile, 'name' | 'role' | 'headline' | 'links' | 'stack'>;

export const buildPersonJsonLd = ({
  name,
  role,
  headline,
  links: { website, github, linkedin },
  stack,
}: PersonFields): PersonJsonLd => ({
  '@type': 'Person',
  name,
  jobTitle: role,
  description: headline,
  url: website,
  knowsAbout: stack.flatMap(({ items }) => items),
  sameAs: [github, linkedin],
});

export const buildCaseStudyJsonLd = (
  {
    slug,
    title,
    outcome,
    year,
    tech,
  }: Pick<CaseStudy, 'slug' | 'title' | 'outcome' | 'year' | 'tech'>,
  author: PersonFields,
): CaseStudyJsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: title,
  description: outcome,
  url: new URL(getCaseStudyPath(slug), siteUrl).href,
  dateCreated: String(year),
  keywords: tech,
  author: buildPersonJsonLd(author),
});

// Escapes every '<', so no value can close the <script> or open an HTML comment in it (Next.js JSON-LD guide).
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replaceAll('<', '\\u003c');
