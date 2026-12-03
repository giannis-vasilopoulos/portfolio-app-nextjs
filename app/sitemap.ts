import type { MetadataRoute } from 'next';
import { siteUrl } from 'lib/site';

// Indexable pages only; /system is noindex.
const paths = ['/'];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
