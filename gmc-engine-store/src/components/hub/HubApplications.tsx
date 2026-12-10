"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import Icon from "../Icon";
import type { HubPageData } from "@/lib/hub";
import type { ListingReference } from "@/lib/listingRelationships";
import { capitalizeTitleWords, formatEngineConditionText } from "@/lib/presentation";

type Data = HubPageData["applications"];
type Unit = Data["units"][number] & { fallbackImage?: string };

function imageKey(image: string, fallback: number) {
  const source = image.trim().replace(/\\/g, "/");
  if (!source) return `missing-image-${fallback}`;
  try {
    const parsed = new URL(source, "https://engined.local");
    const cutoutSource = parsed.pathname === "/api/images/cutout" ? parsed.searchParams.get("src") : null;
    return new URL(cutoutSource ?? parsed.pathname, "https://engined.local").pathname.toLowerCase();
  } catch {
    return source.split(/[?#]/, 1)[0].toLowerCase();
  }
}

function separateRepeatedImages(units: Unit[]) {
  const groups = new Map<string, { key: string; firstIndex: number; items: Unit[] }>();
  units.forEach((unit, index) => {
    const key = imageKey(unit.image, index);
    const group = groups.get(key);
    if (group) group.items.push(unit);
    else groups.set(key, { key, firstIndex: index, items: [unit] });
  });

  const remaining = [...groups.values()];
  const ordered: Unit[] = [];
  let previousKey: string | undefined;
  while (remaining.length) {
    remaining.sort((a, b) => b.items.length - a.items.length || a.firstIndex - b.firstIndex);
    const differentImageIndex = remaining.findIndex((group) => group.key !== previousKey);
    const [group] = remaining.splice(differentImageIndex >= 0 ? differentImageIndex : 0, 1);
    ordered.push(group.items.shift()!);
    previousKey = group.key;
    if (group.items.length) remaining.push(group);
  }
  return ordered;
}

function brandIdentity(brand: string) {
  const key = brandTextKey(brand).replace(/ /g, "");
  if (key === "vw") return "volkswagen";
  if (key === "mercedes") return "mercedesbenz";
  return key;
}

function brandTextKey(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function titleHasBrand(title: string, brand: string) {
  const identity = brandIdentity(brand);
  const aliases = identity === "volkswagen"
    ? ["Volkswagen", "VW"]
    : identity === "mercedesbenz"
      ? ["Mercedes-Benz", "Mercedes"]
      : [brand];
  const titleKey = ` ${brandTextKey(title)} `;
  return aliases.some((alias) => {
    const aliasKey = brandTextKey(alias);
    return aliasKey.length > 0 && titleKey.includes(` ${aliasKey} `);
  });
}

function cardBrandName(hubBrand: string, listingBrand: string) {
  const selected = listingBrand && brandIdentity(listingBrand) !== brandIdentity(hubBrand)
    ? listingBrand
    : hubBrand || listingBrand;
  const identity = brandIdentity(selected);
  if (identity === "mercedesbenz") return "Mercedes-Benz";
  if (identity === "volkswagen") return "Volkswagen";
  if (identity === "seat") return "SEAT";
  if (identity === "citroen") return "Citroën";
  return selected;
}

function displayUnitTitle(title: string, brandName: string, knownBrands: string[]) {
  const formattedTitle = capitalizeTitleWords(title);
  const titleBrandAliases = [
    "Alfa Romeo", "Aston Martin", "BMW", "Citroen", "Citroën", "Dacia", "Fiat", "Ford", "Honda", "Hyundai",
    "Jaguar", "Jeep", "Kia", "Land Rover", "Lexus", "Mazda", "Mercedes-Benz", "Mercedes", "MG", "MINI",
    "Mitsubishi", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "SEAT", "Skoda", "Suzuki", "Toyota",
    "Vauxhall", "Volkswagen", "VW", "Volvo",
  ];
  const alreadyBranded = [...knownBrands, ...titleBrandAliases].some((knownBrand) => titleHasBrand(formattedTitle, knownBrand));
  return brandName && !alreadyBranded ? `${brandName} ${formattedTitle}` : formattedTitle;
}

function UnitCard({ u, title, ctaText, fav, onFav }: { u: Unit; title: string; ctaText: string; fav: boolean; onFav: () => void }) {
  const recon = /reconditioned/i.test(u.condition);
  return (
    <div className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line dark:border-white/12 bg-white dark:bg-white/[0.03] p-2 pb-3 transition-all duration-300 hover:border-primary-400/70 hover:shadow-[0_0_0_1px_rgba(59,130,246,0.25),0_14px_36px_-14px_rgba(8,16,32,0.35)]">
      {/* badge + heart float over the artwork instead of occupying their own row,
          so the full card width and height go to the engine */}
      <div className="relative z-10 -mb-6 flex items-start justify-between gap-2">
        <span className={`rounded-md px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide ${recon ? "bg-primary-600 text-white" : "bg-[#eef1f6] text-ink-600 dark:bg-white/10 dark:text-white/70"}`}>
          {formatEngineConditionText(u.condition)}
        </span>
        <button type="button" onClick={onFav} aria-label="Save" className="shrink-0 text-ink-400 transition-colors hover:text-primary-600 dark:text-white/45">
          <Icon name="heart" className={`h-4 w-4 ${fav ? "fill-red-500 text-red-500" : ""}`} />
        </button>
      </div>

      {/* Bleeds past the card padding to every side. The source PNG is pre-trimmed
          to its alpha bounding box (engine_trim.png) — the untrimmed engine.png
          wastes ~27% of its width and ~16% of its height on transparency, which
          no CSS box size can compensate for. */}
      {/* pt clears the badge/heart row that floats above it — without it the top
          of the engine runs into the pill */}
      <div className="relative -mx-2 h-[168px] pt-9 sm:h-[186px] lg:h-[110px] lg:pt-7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={u.image}
          alt={u.title}
          draggable={false}
          className="h-full w-full object-contain"
          onError={(event) => {
            const image = event.currentTarget;
            const fallback = u.fallbackImage;
            if (fallback && image.getAttribute("src") !== fallback) image.src = fallback;
            else image.hidden = true;
          }}
        />
      </div>

      <div className="mt-1 flex flex-1 flex-col text-center lg:text-left">
        <p className="min-w-0 break-words text-[16px] font-bold leading-tight text-ink-900 dark:text-white [overflow-wrap:anywhere] lg:text-[15px]">{title}</p>
        {u.subtitle && <p className="mt-1 min-w-0 break-words text-[12px] leading-snug text-ink-500 dark:text-white/60 [overflow-wrap:anywhere] lg:text-[11.5px]">{u.subtitle}</p>}
        {u.price && <p className="mt-auto pt-2 text-[21px] font-extrabold leading-none text-ink-900 dark:text-white lg:text-[20px]">{u.price}</p>}
        <Link href={u.href} className={`${u.price ? "mt-2" : "mt-auto"} pt-2 inline-flex items-center justify-center gap-1.5 text-[13px] font-bold text-primary-600 hover:text-primary-500 dark:text-primary-400 lg:justify-start lg:text-[13px]`}>
          {ctaText}
          <Icon name="arrow-right" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export default function HubApplications({ data, listings = [], brandName = "" }: { data: Data; listings?: ListingReference[]; brandName?: string }) {
  const units = useMemo(() => separateRepeatedImages(data.units), [data.units]);
  const listingBrandByHref = useMemo(() => new Map(listings.map((listing) => [listing.href, listing.brandName ?? ""])), [listings]);
  const knownBrands = useMemo(() => [...new Set([brandName, ...listings.map((listing) => listing.brandName ?? "")].filter(Boolean))], [brandName, listings]);
  const n = units.length;
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setFavs((p) => {
      const s = new Set(p);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  const carouselRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const update = () => {
      const overflow = carousel.scrollWidth > carousel.clientWidth + 1;
      setHasOverflow(overflow);
      setCanScrollLeft(carousel.scrollLeft > 1);
      setCanScrollRight(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 1);
    };
    update();
    carousel.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(carousel);
    if (carousel.firstElementChild) observer.observe(carousel.firstElementChild);
    return () => {
      carousel.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [n]);

  const scrollCards = (direction: -1 | 1) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollBy({ left: direction * Math.max(carousel.clientWidth * 0.82, 220), behavior: "smooth" });
  };

  const handleCarouselKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    scrollCards(event.key === "ArrowRight" ? 1 : -1);
  };

  return (
    <section className="bg-white dark:bg-[#070c18] py-6 lg:py-7">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="lg:rounded-xl lg:border lg:border-line lg:dark:border-white/10 lg:bg-[#f7f9fc] lg:dark:bg-white/[0.02] lg:p-6">
          <h2 className="text-[24px] font-bold leading-tight tracking-tight text-ink-900 dark:text-white sm:text-[28px] lg:text-[24px]">{capitalizeTitleWords(data.title)}</h2>
          <p className="mt-2 max-w-4xl text-[13.5px] leading-[1.7] text-ink-600 dark:text-white/65 lg:mt-1.5 lg:text-[13px]">{data.subtitle}</p>
          <div className="mt-4 flex min-h-9 items-center justify-end gap-2">
            <p className="sr-only" role="status" aria-live="polite">{n} vehicle applications available</p>
            {hasOverflow && (
              <>
                <button
                  type="button"
                  onClick={() => scrollCards(-1)}
                  disabled={!canScrollLeft}
                  aria-label="Scroll vehicle applications left"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-700 transition-colors hover:border-primary-300 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/80"
                >
                  <Icon name="chevron-left" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCards(1)}
                  disabled={!canScrollRight}
                  aria-label="Scroll vehicle applications right"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink-700 transition-colors hover:border-primary-300 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-35 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/80"
                >
                  <Icon name="chevron-right" className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          <div
            ref={carouselRef}
            role="region"
            aria-label="Vehicle applications"
            aria-roledescription="carousel"
            tabIndex={0}
            onKeyDown={handleCarouselKeyDown}
            className="flex w-full min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
          >
            {units.map((u, index) => {
              const brand = cardBrandName(brandName, listingBrandByHref.get(u.href) ?? "");
              const title = displayUnitTitle(u.title, brand, knownBrands);
              return (
                <div
                  key={`${u.id}-${index}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${n}: ${title}`}
                  className="w-[82vw] max-w-[290px] shrink-0 snap-start sm:w-[42vw] sm:max-w-[320px] lg:w-[calc(25%_-_12px)] lg:min-w-[220px] lg:max-w-none xl:w-[calc((100%-6rem)/7)] xl:min-w-0"
                >
                  <UnitCard
                    u={u}
                    title={title}
                    ctaText={data.ctaText}
                    fav={favs.has(u.id)}
                    onFav={() => toggle(u.id)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <details id="all-applications" className="group mt-5 overflow-hidden rounded-xl border border-line bg-[#f7f9fc] shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-ink-900 outline-none transition-colors hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 dark:text-white dark:hover:bg-white/[0.04] [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block text-[13px] font-bold">Browse all engine listings</span>
              <span className="mt-1 block text-[11.5px] font-medium text-ink-500 dark:text-white/55">See every vehicle application available for this engine family.</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-1 text-[10px] font-bold tabular-nums text-primary-700 dark:border-primary-400/25 dark:bg-primary-400/10 dark:text-primary-300">
                {listings.length} {listings.length === 1 ? "listing" : "listings"}
              </span>
              <Icon name="chevron-right" className="h-4 w-4 text-ink-400 transition-transform duration-200 group-open:rotate-90 dark:text-white/50" />
            </span>
          </summary>
          {listings.length ? (
            <ul className="grid max-h-[560px] grid-cols-1 gap-2 overflow-y-auto border-t border-line p-3 dark:border-white/10 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
              {listings.map((listing) => (
                <li key={listing.href}>
                  <Link href={listing.href} className="group/item flex min-h-[68px] items-center justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2.5 transition-colors hover:border-primary-300 hover:bg-primary-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-primary-400/40 dark:hover:bg-primary-400/[0.06]">
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-semibold leading-snug text-ink-800 group-hover/item:text-primary-700 dark:text-white/90 dark:group-hover/item:text-primary-300">
                        {listing.fitments[0] || listing.title}
                      </span>
                      {listing.fitments[0] && listing.title !== listing.fitments[0] && (
                        <span className="mt-1 block truncate text-[10.5px] text-ink-500 dark:text-white/50">{listing.title}</span>
                      )}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${/recon/i.test(listing.condition) ? "bg-primary-50 text-primary-700 dark:bg-primary-400/10 dark:text-primary-300" : "bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-white/60"}`}>
                        {formatEngineConditionText(/recon/i.test(listing.condition) ? "Reconditioned" : "Used")}
                      </span>
                      <Icon name="chevron-right" className="h-3.5 w-3.5 text-ink-400 transition-transform group-hover/item:translate-x-0.5 group-hover/item:text-primary-600 dark:text-white/35" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="border-t border-line px-4 py-5 text-[12px] text-ink-500 dark:border-white/10 dark:text-white/55">No listing routes are currently indexed for this engine family.</p>}
        </details>
      </div>
    </section>
  );
}
