"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "../Icon";
import { useQuoteModal } from "../quote/QuoteModal";
import type { BrandPageData } from "@/lib/brand";

type Data = BrandPageData["engineFamilies"];
type Family = Data["families"][number] & { image?: string; searchTerms?: string[] };
type Filter = "All engines" | "Diesel" | "Petrol" | "Shared Platform" | "AMG";

function normalizedSearchText(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matchesFamilySearch(family: Family, brand: string, query: string) {
  const normalizedQuery = normalizedSearchText(query);
  if (!normalizedQuery) return true;
  const searchableText = normalizedSearchText([brand, family.code, family.spec, ...(family.searchTerms ?? [])].join(" "));
  const compactQuery = normalizedQuery.replace(/\s/g, "");
  const compactText = searchableText.replace(/\s/g, "");
  return searchableText.includes(normalizedQuery)
    || compactText.includes(compactQuery)
    || normalizedQuery.split(/\s+/).every((term) => searchableText.includes(term));
}

function suggestionScore(family: Family, query: string) {
  const compactQuery = normalizedSearchText(query).replace(/\s/g, "");
  const compactCode = normalizedSearchText(family.code).replace(/\s/g, "");
  if (compactCode === compactQuery) return 0;
  if (compactCode.startsWith(compactQuery)) return 1;
  if (compactCode.includes(compactQuery)) return 2;
  return 3;
}

function familyType(family: Family): Filter {
  const code = family.code.toLowerCase();
  const spec = family.spec.toLowerCase();
  if ("classification" in family && typeof family.classification === "string" && family.classification.toLowerCase().includes("shared")) return "Shared Platform";
  if (spec.includes("shared platform")) return "Shared Platform";
  if (spec.includes("amg")) return "AMG";
  if (spec.includes("petrol")) return "Petrol";
  if (spec.includes("diesel") || /\b(cdi|dci|tdi|hdi|cdti|crdi|bluehdi|multijet|jtd)\b/.test(spec)) return "Diesel";
  if (/^om\d/.test(code)) return "Diesel";
  if (/^m\d/.test(code) && !/\bd\b/.test(code)) return "Petrol";
  return "Diesel";
}

function details(family: Family) {
  const parts = family.spec.split("·").map((part) => part.trim());
  const fuel = familyType(family) === "Petrol" || familyType(family) === "AMG" ? "Petrol" : "Diesel";
  return { displacement: parts[0] || family.spec, fuel };
}

function filterLabel(item: Filter): string {
  return item === "All engines" ? "All" : item === "Shared Platform" ? "Shared" : item;
}

function FamilyCard({ family, brand, onOpen, id }: { family: Family; brand: string; onOpen?: () => void; id: string }) {
  const { displacement, fuel } = details(family);
  const className = "group relative flex min-h-[136px] w-full items-center justify-between overflow-hidden rounded-xl border border-white/25 bg-white/[0.04] p-4 text-left transition hover:-translate-y-0.5 hover:border-primary-400/80 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400";
  const content = (
    <>
      <span className="relative z-10 min-w-0 pr-2">
        <span className="block text-[19px] font-extrabold leading-tight tracking-tight text-white sm:text-[21px]">{family.code}</span>
        <span className="mt-2 block text-[12px] font-semibold text-white/85">{displacement} {fuel}</span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary-300">{family.href ? "Explore applications" : "Get engine quotes"} <Icon name="arrow-right" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
      </span>
      {family.image && <img src={family.image} alt={`${brand} ${family.code} engine`} className="pointer-events-none absolute right-[-20px] top-1/2 h-[120px] w-[58%] -translate-y-1/2 object-contain opacity-90 mix-blend-screen" />}
    </>
  );
  if (family.href) return <Link id={id} href={family.href} className={className}>{content}</Link>;
  return <button id={id} type="button" onClick={onOpen} className={className}>{content}</button>;
}

export default function BrandEngineFamilies({ data, brand, brandSlug }: { data: Data; brand: string; brandSlug: string }) {
  const families = data.families as Family[];
  const router = useRouter();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("All engines");
  const [search, setSearch] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const { open } = useQuoteModal();
  const filters = ["All engines", ...(["Diesel", "Petrol", "Shared Platform", "AMG"] as Filter[]).filter((item) => families.some((family) => familyType(family) === item))] as Filter[];
  const filtered = useMemo(() => {
    return families.filter((family) => {
      const filterMatch = filter === "All engines" || familyType(family) === filter;
      return filterMatch && matchesFamilySearch(family, brand, search);
    });
  }, [families, filter, search, brand]);
  const suggestions = useMemo(() => search.trim()
    ? [...filtered].sort((a, b) => suggestionScore(a, search) - suggestionScore(b, search) || a.code.localeCompare(b.code)).slice(0, 6)
    : [], [filtered, search]);
  const displayFamilies = [...filtered.filter((family) => Boolean(family.href)), ...filtered.filter((family) => !family.href)];

  useEffect(() => {
    if (!suggestionsOpen) return;
    const closeIfOutside = (event: Event) => {
      if (!searchContainerRef.current?.contains(event.target as Node)) {
        setSuggestionsOpen(false);
        setActiveSuggestion(-1);
      }
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
    };
  }, [suggestionsOpen]);

  function selectFamily(family: Family) {
    setSearch(family.code);
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
    if (family.href) router.push(family.href);
    else openFamily(family);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1);
    } else if (event.key === "Enter" && suggestionsOpen && suggestions.length) {
      event.preventDefault();
      selectFamily(suggestions[activeSuggestion >= 0 ? activeSuggestion : 0]);
    } else if (event.key === "Escape") {
      setSuggestionsOpen(false);
      setActiveSuggestion(-1);
    }
  }

  function openFamily(family: Family) {
    const { displacement, fuel } = details(family);
    open({
      heading: `Get quotes for your ${brand} ${family.code} engine`,
      engine: { brand, code: family.code, displacement, fuel, image: family.image, href: family.href },
      returnFocusId: `brand-family-${brandSlug}-${family.code.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`,
    });
  }

  return (
    <section id="engine-families" className="scroll-mt-20 bg-white">
      <div className="navy-panel relative overflow-hidden border-y border-primary-500/70">
        <div className="hero-dots pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-content px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[24px] font-extrabold tracking-tight text-white sm:text-[28px]">Explore {brand}  Engine Families</h2>
              <p className="mt-1 max-w-2xl text-[13px] text-white/65">Browse diesel and petrol engine families, then explore the relevant applications.</p>
            </div>
            <Link href="/engines" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-white underline underline-offset-4 hover:text-primary-300">View all engine families <Icon name="arrow-right" className="h-4 w-4" /></Link>
          </div>

          <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div ref={searchContainerRef} className="relative min-w-0">
              <label htmlFor={`engine-family-search-${brandSlug}`} className="sr-only">Search {brand} engine codes or vehicles</label>
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
              <input
                id={`engine-family-search-${brandSlug}`}
                type="search"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={suggestionsOpen && Boolean(search.trim())}
                aria-controls={suggestions.length ? `engine-family-search-options-${brandSlug}` : undefined}
                aria-activedescendant={activeSuggestion >= 0 && activeSuggestion < suggestions.length ? `engine-family-search-option-${brandSlug}-${activeSuggestion}` : undefined}
                autoComplete="off"
                value={search}
                onFocus={() => setSuggestionsOpen(Boolean(search.trim()))}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSuggestionsOpen(true);
                  setActiveSuggestion(-1);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search engine code or vehicle, e.g. N47 or 320d"
                className="w-full rounded-lg border border-white/15 bg-white/[0.08] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-primary-400 focus:ring-2 focus:ring-primary-400/30"
              />
              {suggestionsOpen && search.trim() && (
                <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-white/15 bg-[#0b1425] shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                  {suggestions.length ? (
                    <ul id={`engine-family-search-options-${brandSlug}`} role="listbox" aria-label={`${brand} engine family suggestions`} className="max-h-80 overflow-y-auto p-1.5">
                      {suggestions.map((family, index) => (
                        <li
                          key={family.code}
                          id={`engine-family-search-option-${brandSlug}-${index}`}
                          role="option"
                          aria-selected={activeSuggestion === index}
                          onMouseEnter={() => setActiveSuggestion(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => selectFamily(family)}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition ${activeSuggestion === index ? "bg-white/10" : "hover:bg-white/[0.06]"}`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-extrabold text-white">{family.code}</span>
                            <span className="mt-0.5 block truncate text-[11px] text-white/60">{family.spec}</span>
                          </span>
                          <span className="shrink-0 text-[10px] font-semibold text-primary-300">{family.href ? "View family" : "Get a quote"}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p role="status" className="px-4 py-3 text-[12px] text-white/65">No matching engine family or vehicle. Try another code or model.</p>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-nowrap gap-1.5 overflow-hidden sm:flex-wrap sm:gap-2" role="tablist" aria-label={`${brand} engine family filters`}>
              {filters.map((item) => <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => { setFilter(item); setActiveSuggestion(-1); }} className={`min-w-0 flex-1 rounded-lg border px-1.5 py-2 text-[9px] font-bold transition sm:flex-none sm:px-3.5 sm:text-[12px] ${filter === item ? "border-primary-500 bg-primary-600 text-white" : "border-white/25 bg-white/[0.04] text-white/75 hover:border-primary-400 hover:text-white"}`}><span className="sm:hidden">{filterLabel(item)}</span><span className="hidden sm:inline">{item}</span></button>)}
            </div>
          </div>

          {filtered.length ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2 lg:grid-cols-4" role="list" aria-label={`${brand} engine families`}>
              {displayFamilies.map((family, index) => {
                const id = `brand-family-${brandSlug}-${family.code.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
                return (
                  <div key={family.code} role="listitem" className={index >= 4 ? `${!search.trim() ? "lg:hidden " : ""}max-sm:hidden` : ""}>
                    <FamilyCard id={id} family={family} brand={brand} onOpen={() => openFamily(family)} />
                  </div>
                );
              })}
            </div>
          ) : <div className="mt-4 rounded-xl border border-dashed border-white/20 px-4 py-8 text-center text-[13px] text-white/65 sm:mt-5">No engine families or vehicle applications match this search and filter. Try another code or vehicle.</div>}
          <p className="mt-4 text-[11px] leading-relaxed text-white/60 sm:mt-5">{data.description} Engine family alone does not confirm fitment. Your supplier checks the exact specification before purchase.</p>
        </div>
      </div>
    </section>
  );
}
