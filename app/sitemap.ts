import type { MetadataRoute } from 'next';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { getCaseStudyPath } from 'lib/content/case-study-path';
import { siteUrl } from 'lib/site';

// Indexable pages only; /system is noindex.
const paths = [
  '/',
  '/about',
  ...getPublishedCaseStudies().map(({ slug }) => getCaseStudyPath(slug)),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
