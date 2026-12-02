import hubPage from "@/data/hubPage.json";
import { pageContext, resolveLinks } from "@/lib/links";
import { resolveHubImages } from "@/lib/imageMapping";
import { getListingsForEngine, listingForChassis, modelLinkForHeroBullet, modelLinksForCompatibility } from "@/lib/listingRelationships";

/** Use one representative record shape rather than a union of all 132 hub JSON records. */
type HubPageShape = typeof hubPage["om651"];
export type HubPageData = HubPageShape & {
  hero: HubPageShape["hero"] & {
    heading?: string;
    bullets?: string[];
    descriptionAfterBullets?: string;
    bulletLabelLinks?: Record<string, { text: string; href: string }>;
  };
  schema?: string | Record<string, unknown>;
};

export type HubCompatibilityRow = HubPageData["compatibility"]["rows"][number] & {
  modelLinks: { href: string; name: string }[];
  chassisHref?: string;
};

export type ResolvedHubPageData = HubPageData & {
  compatibility: HubPageData["compatibility"] & { rows: HubCompatibilityRow[] };
};

export const hubSlugs = Object.keys(hubPage);

/** Engine hub pages live at /engines/<engineSlug>; the JSON is keyed by that slug. */
export function getHubData(engineSlug: string): ResolvedHubPageData | undefined {
  const data = (hubPage as unknown as Record<string, HubPageData>)[engineSlug];
  if (!data) return undefined;
  const resolved = resolveHubImages(resolveLinks(data, pageContext(data.hero.brand)), engineSlug);
  const listings = getListingsForEngine(engineSlug);
  const bulletLabelLinks: NonNullable<HubPageData["hero"]["bulletLabelLinks"]> = {};
  for (const bullet of resolved.hero.bullets ?? []) {
    const label = bullet.match(/^\s*(?:[-*+]\s*)?\*\*(.+?):\*\*/)?.[1];
    if (!label) continue;
    const match = modelLinkForHeroBullet(label);
    if (match) bulletLabelLinks[label] = match;
  }

  return {
    ...resolved,
    hero: { ...resolved.hero, bulletLabelLinks },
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
