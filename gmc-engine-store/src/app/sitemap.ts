import type { MetadataRoute } from "next";
import registry from "@/lib/navigation/route-registry.json";
import { getSitemapEntries } from "@/lib/navigation/sitemap";
import { SITE_URL } from "@/lib/site";

const publishedIndexablePaths = new Set(
  registry
    .filter((row) =>
      ["live-200", "content-ready", "new-route"].includes(row.status) &&
      !["/search", "/blog", "/sitemap"].includes(row.href),
    )
    .map((row) => row.href),
);

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitemapEntries(SITE_URL, publishedIndexablePaths);
}
