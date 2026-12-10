import type { MetadataRoute } from 'next';
import registry from './route-registry.json';
import hubPage from '@/data/hubPage.json';
import { engineHubHref } from '@/lib/engineRoutes';

function sitemapHref(href: string): string {
  const match = /^\/engines\/([^/]+)\/?$/.exec(href);
  return match && Object.prototype.hasOwnProperty.call(hubPage, match[1]) ? engineHubHref(match[1]) : href;
}

// Pass the application's real publication registry; prepared content is not proof of deployment.
export function getSitemapEntries(origin: string, publishedIndexablePaths: ReadonlySet<string>): MetadataRoute.Sitemap {
  return registry
    .filter((row) => row.href !== "/search" && publishedIndexablePaths.has(row.href))
    .map((row) => ({ url: new URL(sitemapHref(row.href), origin).href }));
}
