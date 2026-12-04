import hubPage from "@/data/hubPage.json";
import { pageContext, resolveLinks } from "@/lib/links";
import { resolveHubImages } from "@/lib/imageMapping";
import { getListingsForEngine, listingForChassis, modelLinkForHeroBullet, modelLinksForHubCompatibility } from "@/lib/listingRelationships";

/** Use one representative record shape rather than a union of all 132 hub JSON records. */
type HubPageShape = typeof hubPage["om651"];
export type HubPageData = HubPageShape & {
  hero: HubPageShape["hero"] & {
    heading?: string;
    bullets?: string[];
    descriptionAfterBullets?: string;
    bulletLabelLinks?: Record<string, { text: string; href: string }>;
    bulletLabelHighlights?: Record<string, string>;
  };
  schema?: string | Record<string, unknown>;
};

export type HubCompatibilityRow = HubPageData["compatibility"]["rows"][number] & {
  modelLinks: { href: string; name: string; brandName: string }[];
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
  const bulletLabelHighlights: NonNullable<HubPageData["hero"]["bulletLabelHighlights"]> = {};
  for (const bullet of resolved.hero.bullets ?? []) {
    const label = bullet.match(/^\s*(?:[-*+]\s*)?\*\*(.+?):\*\*/)?.[1];
    if (!label) continue;
    const match = modelLinkForHeroBullet(label);
    if (match) {
      bulletLabelHighlights[label] = match.text;
      if (match.href) bulletLabelLinks[label] = { text: match.text, href: match.href };
    }
  }

  return {
    ...resolved,
    hero: { ...resolved.hero, bulletLabelLinks, bulletLabelHighlights },
    breadcrumb: resolved.breadcrumb.filter((item) => item.href !== "/engines"),
    compatibility: {
      ...resolved.compatibility,
      rows: resolved.compatibility.rows.map((row) => ({
        ...row,
        modelLinks: modelLinksForHubCompatibility(data.hero.brand, row.model, row.href).map(({ href, name, brandName }) => ({ href, name, brandName })),
        chassisHref: listingForChassis(listings, row.chassis)?.href,
      })),
    },
  } as ResolvedHubPageData;
}
