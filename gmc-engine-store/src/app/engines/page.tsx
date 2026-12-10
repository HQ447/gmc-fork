import type { Metadata } from "next";
import Link from "next/link";
import hubPage from "@/data/hubPage.json";
import EngineCatalogueClient, { type EngineCatalogueBrand, type EngineCatalogueItem } from "@/components/EngineCatalogueClient";
import { getNavMenu } from "@/lib/navMenu";
import { engineHubHref } from "@/lib/engineRoutes";

export const metadata: Metadata = {
  title: "All Engine Families | GMC Engine Store",
  description: "Browse GMC engine hubs by engine code and find compatible Used or Reconditioned units.",
  alternates: { canonical: "/engines" },
};

export default function EnginesPage() {
  const menu = getNavMenu();
  const brands: EngineCatalogueBrand[] = menu.engineGroups.map((group) => ({ id: group.id, name: group.label, logo: group.logo }));
  const hubs: EngineCatalogueItem[] = Object.entries(hubPage as Record<string, any>).map(([slug, page]) => {
    const brand = String(page.hero.brand ?? "");
    const group = menu.engineGroups.find((item) => item.label === brand);
    return {
      slug,
      code: slug.toUpperCase(),
      brandId: group?.id ?? "",
      brand,
      description: String(page.hero.description ?? ""),
      href: engineHubHref(slug),
    };
  }).sort((a, b) => `${a.brand} ${a.code}`.localeCompare(`${b.brand} ${b.code}`, undefined, { numeric: true }));

  return (
    <>
      <main id="main-content" className="min-h-screen bg-[#f7f9fc] dark:bg-[#070c18]">
        <section className="navy-panel">
          <div className="mx-auto max-w-content px-3 pt-10 pb-4 lg:px-0 lg:pt-14 lg:pb-4">
            <nav aria-label="Breadcrumb" className="text-[12px] text-ink-400">
              <Link href="/" className="hover:text-white">Home</Link>
              <span className="mx-1.5 opacity-50">/</span>
              <span className="text-white/80">Engines</span>
            </nav>
            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.2em] text-primary-400">Engine catalogue</p>
            <h1 className="mt-2 text-[34px] font-extrabold tracking-tight text-white sm:text-[46px]">All Engine Families</h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-400 sm:text-[15px]">
              Choose an engine family to see compatible vehicles, available units and fitment guidance.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-content min-w-0 px-3 pt-2 pb-8 lg:px-0 lg:pt-2 lg:pb-12">
          <EngineCatalogueClient brands={brands} engines={hubs} />
        </section>
      </main>
    </>
  );
}
