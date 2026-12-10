import brandPage from "@/data/brandPage.json";
import hubPage from "@/data/hubPage.json";
import { brandLogoForName } from "@/lib/brandLogos";
import { engineHubHref } from "@/lib/engineRoutes";

export type NavMenuItem = { label: string; href: string };
export type EngineMenuGroup = { id: string; label: string; logo: string; engines: NavMenuItem[] };
export type NavMenu = { engines: NavMenuItem[]; engineGroups: EngineMenuGroup[]; brands: NavMenuItem[] };

/**
 * Navbar dropdowns are built from the pages that actually exist (one entry per brand page and
 * per engine hub), so the menu never links to a 404 and grows as pages are added.
 */
export function getNavMenu(): NavMenu {
  const brands = Object.entries(brandPage as Record<string, any>).map(([slug, p]) => ({
    label: (p as { hero: { name?: string; brand?: string } }).hero.name || (p as { hero: { brand?: string } }).hero.brand || slug,
    href: `/${slug}`,
  }));
  const groups = new Map<string, EngineMenuGroup>();
  for (const [slug, page] of Object.entries(hubPage as Record<string, any>)) {
    const label = String(page.hero?.brand ?? "Other");
    const id = label.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const group = groups.get(id) ?? { id, label, logo: brandLogoForName(label), engines: [] };
    group.engines.push({ label: slug.toUpperCase(), href: engineHubHref(slug) });
    groups.set(id, group);
  }
  const engineGroups = [...groups.values()]
    .map((group) => ({
      ...group,
      engines: group.engines.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const engines = engineGroups.flatMap((group) => group.engines.map((engine) => ({
    ...engine,
    label: `${group.label} ${engine.label} engine`,
  })));
  return { engines, engineGroups, brands };
}
