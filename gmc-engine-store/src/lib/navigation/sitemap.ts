import type { MetadataRoute } from 'next';
import registry from './route-registry.json';
// Pass the application's real publication registry; prepared content is not proof of deployment.
export function getSitemapEntries(origin: string, publishedIndexablePaths: ReadonlySet<string>): MetadataRoute.Sitemap {
  return registry.filter(row => row.href !== '/search' && publishedIndexablePaths.has(row.href)).map(row => ({ url: new URL(row.href, origin).href }));
}
