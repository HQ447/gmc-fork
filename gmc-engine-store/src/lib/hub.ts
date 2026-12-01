import hubPage from "@/data/hubPage.json";
import { pageContext, resolveLinks } from "@/lib/links";
import { resolveHubImages } from "@/lib/imageMapping";
import { getListingsForEngine, listingForChassis, modelLinksForCompatibility } from "@/lib/listingRelationships";

export type HubPageData = (typeof hubPage)[keyof typeof hubPage];

export type HubCompatibilityRow = HubPageData["compatibility"]["rows"][number] & {
  modelLinks: { href: string; name: string }[];
  chassisHref?: string;
};

export type ResolvedHubPageData = Omit<HubPageData, "compatibility"> & {
  compatibility: Omit<HubPageData["compatibility"], "rows"> & { rows: HubCompatibilityRow[] };
};

export const hubSlugs = Object.keys(hubPage);

/** Engine hub pages live at /engines/<engineSlug>; the JSON is keyed by that slug. */
export function getHubData(engineSlug: string): ResolvedHubPageData | undefined {
  const data = (hubPage as Record<string, HubPageData>)[engineSlug];
  if (!data) return undefined;
  const resolved = resolveHubImages(resolveLinks(data, pageContext(data.hero.brand)), engineSlug);
  const listings = getListingsForEngine(engineSlug);
  return {
    ...resolved,
    breadcrumb: resolved.breadcrumb.filter((item) => item.href !== "/engines"),
    compatibility: {
      ...resolved.compatibility,
      rows: resolved.compatibility.rows.map((row) => ({
        ...row,
        modelLinks: modelLinksForCompatibility(data.hero.brand, row.model).map(({ href, name }) => ({ href, name })),
        chassisHref: listingForChassis(listings, row.chassis)?.href,
      })),
    },
  } as ResolvedHubPageData;
}
