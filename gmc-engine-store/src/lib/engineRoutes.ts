import hubPage from "@/data/hubPage.json";

type HubRecord = { hero?: { brand?: string } };
const hubs = hubPage as Record<string, HubRecord>;

/** Stable brand segment used by engine hub routes, derived from the hub's brand data. */
export function engineBrandSlug(brand: string): string {
  const slug = brand
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug}-engine`;
}

const brandSlugByEngine = new Map(
  Object.entries(hubs).map(([engineSlug, hub]) => [engineSlug, hub.hero?.brand ? engineBrandSlug(hub.hero.brand) : ""]),
);
const knownEngineBrandSlugs = new Set(brandSlugByEngine.values());

export function engineBrandSlugFor(engineSlug: string): string | undefined {
  return brandSlugByEngine.get(engineSlug) || undefined;
}

export function engineHubHref(engineSlug: string): string {
  const brandSlug = engineBrandSlugFor(engineSlug);
  return brandSlug ? `/engines/${brandSlug}/${engineSlug}` : `/engines/${engineSlug}`;
}

export function isEngineBrandSlug(brandSlug: string): boolean {
  return knownEngineBrandSlugs.has(brandSlug);
}

/** Return the engine only when the URL's brand segment matches its hub data. */
export function engineForBrandRoute(brandSlug: string, engineSlug: string): string | undefined {
  return hubs[engineSlug] && engineBrandSlugFor(engineSlug) === brandSlug ? engineSlug : undefined;
}
