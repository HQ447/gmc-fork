"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

export type EngineCatalogueBrand = { id: string; name: string; logo: string };
export type EngineCatalogueItem = {
  slug: string;
  code: string;
  brandId: string;
  brand: string;
  description: string;
  href: string;
};

export default function EngineCatalogueClient({ brands, engines }: { brands: EngineCatalogueBrand[]; engines: EngineCatalogueItem[] }) {
  const [activeBrand, setActiveBrand] = useState("all");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ribbon = ribbonRef.current;
    if (!ribbon) return;
    const update = () => {
      setCanScrollLeft(ribbon.scrollLeft > 1);
      setCanScrollRight(ribbon.scrollLeft + ribbon.clientWidth < ribbon.scrollWidth - 1);
    };
    update();
    ribbon.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(ribbon);
    if (ribbon.firstElementChild) observer.observe(ribbon.firstElementChild);
    return () => {
      ribbon.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [brands.length]);

  useEffect(() => {
    activeCardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }, [activeBrand]);

  const selectedEngines = activeBrand === "all" ? engines : engines.filter((engine) => engine.brandId === activeBrand);
  const scrollRibbon = (direction: -1 | 1) => {
    ribbonRef.current?.scrollBy({ left: direction * Math.max(ribbonRef.current.clientWidth * 0.75, 180), behavior: "smooth" });
  };

  return (
    <>
      <div className="mb-2 flex min-w-0 items-center gap-2" aria-label="Filter engine hubs by brand">
        <button
          type="button"
          aria-label="Scroll brands left"
          onClick={() => scrollRibbon(-1)}
          hidden={!canScrollLeft}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-700 transition-colors hover:border-primary-300 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-40 dark:border-white/15 dark:bg-[#0b1226] dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-200"
        >
          <Icon name="chevron-left" className="h-4 w-4" />
        </button>
        <div
          ref={ribbonRef}
          role="group"
          aria-label="Engine brands"
          className="flex min-w-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            ref={activeBrand === "all" ? activeCardRef : null}
            type="button"
            aria-pressed={activeBrand === "all"}
            onClick={() => setActiveBrand("all")}
            className={`flex h-10 shrink-0 snap-start items-center justify-center rounded-lg border px-3 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${activeBrand === "all" ? "border-primary-600 bg-primary-600 text-white dark:border-blue-400 dark:bg-primary-600 dark:text-white" : "border-line bg-white text-ink-700 hover:border-primary-300 hover:text-primary-700 dark:border-white/15 dark:bg-[#0b1226] dark:text-slate-200 dark:hover:border-blue-400 dark:hover:bg-white/[0.06] dark:hover:text-white"}`}
          >
            All Brands
          </button>
          {brands.map((brand) => {
            const active = activeBrand === brand.id;
            return (
              <button
                key={brand.id}
                ref={active ? activeCardRef : null}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveBrand(brand.id)}
                className={`flex h-10 shrink-0 snap-start items-center gap-2 rounded-lg border px-3 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${active ? "border-primary-600 bg-primary-50 text-primary-800 dark:border-blue-400/60 dark:bg-blue-500/15 dark:text-blue-200" : "border-line bg-white text-ink-700 hover:border-primary-300 hover:bg-primary-50/60 hover:text-primary-700 dark:border-white/15 dark:bg-[#0b1226] dark:text-slate-200 dark:hover:border-blue-400 dark:hover:bg-white/[0.06] dark:hover:text-white"}`}
              >
                <Image src={brand.logo} alt="" aria-hidden="true" width={21} height={21} className="h-[21px] w-[21px] shrink-0 object-contain" />
                <span>{brand.name}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label="Scroll brands right"
          onClick={() => scrollRibbon(1)}
          hidden={!canScrollRight}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-700 transition-colors hover:border-primary-300 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/15 dark:bg-[#0b1226] dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-200"
        >
          <Icon name="chevron-right" className="h-4 w-4" />
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {selectedEngines.length} {selectedEngines.length === 1 ? "engine hub" : "engine hubs"}{activeBrand === "all" ? " across all brands" : ` for ${brands.find((brand) => brand.id === activeBrand)?.name ?? "the selected brand"}`}.
      </p>
      <div id="engine-results" className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {selectedEngines.map((engine) => (
          <Link
            key={engine.slug}
            href={engine.href}
            className="group rounded-2xl border border-line bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/10 dark:bg-[#0b1226] dark:hover:border-blue-400/60"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-600 dark:text-blue-300">{engine.brand}</p>
            <h2 className="mt-2 text-[19px] font-extrabold text-ink-900 group-hover:text-primary-600 dark:text-white dark:group-hover:text-blue-300">{engine.code}</h2>
            <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink-500 dark:text-slate-400">{engine.description}</p>
            <span className="mt-4 inline-flex text-[12px] font-bold text-primary-600 dark:text-blue-300">View engine hub →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
