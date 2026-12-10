"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Icon from "./Icon";
import type { HomepageDiscoveryData, HomepageEngineFamily } from "@/lib/homepageDiscovery";

function normalizedSearchText(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matchesFamilySearch(family: HomepageEngineFamily, query: string) {
  const normalizedQuery = normalizedSearchText(query);
  if (!normalizedQuery) return true;
  const searchableText = normalizedSearchText([
    family.brand,
    family.code,
    family.displacement,
    family.fuel,
    ...family.searchTerms,
  ].join(" "));
  const compactQuery = normalizedQuery.replace(/\s/g, "");
  const compactText = searchableText.replace(/\s/g, "");
  return searchableText.includes(normalizedQuery)
    || compactText.includes(compactQuery)
    || normalizedQuery.split(/\s+/).every((term) => searchableText.includes(term));
}

function suggestionScore(family: HomepageEngineFamily, query: string) {
  const compactQuery = normalizedSearchText(query).replace(/\s/g, "");
  const compactCode = normalizedSearchText(family.code).replace(/\s/g, "");
  if (compactCode === compactQuery) return 0;
  if (compactCode.startsWith(compactQuery)) return 1;
  if (compactCode.includes(compactQuery)) return 2;
  return 3;
}

function EngineFamilyCard({ family }: { family: HomepageEngineFamily }) {
  return (
    <Link
      href={family.href}
      className="group flex h-[162px] flex-col rounded-xl border border-white/60 bg-[#0a203e] p-3.5 text-left transition hover:-translate-y-1 hover:border-primary-400 hover:shadow-[0_16px_36px_rgba(0,0,0,0.22)] sm:h-[172px] sm:p-4"
      aria-label={`Explore applications for ${family.brand} ${family.code}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-extrabold uppercase tracking-wide text-white/90">{family.brand}</p>
          <h3 className="mt-0.5 text-[24px] font-extrabold tracking-tight text-primary-400 sm:text-[26px]">{family.code}</h3>
          <p className="mt-0.5 text-[13px] font-medium text-white/90">{[family.displacement, family.fuel].filter(Boolean).join(" ")}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={family.image} alt={`${family.brand} ${family.code} engine`} className="h-16 w-[48%] object-contain object-right sm:h-20" loading="lazy" />
      </div>
      <span className="mt-auto inline-flex items-center gap-2 pt-1 text-[13px] font-extrabold text-white">
        Explore Applications
        <Icon name="arrow-right" className="h-5 w-5 text-primary-400 transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export default function KnowYourEngineCodeSection({ data }: { data: HomepageDiscoveryData }) {
  const router = useRouter();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const normalizedQuery = normalizedSearchText(query);
  const matches = useMemo(
    () => data.engineFamilies.filter((family) => matchesFamilySearch(family, query)),
    [data.engineFamilies, query],
  );
  const visibleFamilies = normalizedQuery ? matches : matches.slice(0, 4);
  const suggestions = useMemo(() => normalizedQuery
    ? [...matches].sort((a, b) => suggestionScore(a, query) - suggestionScore(b, query) || a.code.localeCompare(b.code)).slice(0, 8)
    : [], [matches, normalizedQuery, query]);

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

  function selectFamily(family: HomepageEngineFamily) {
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
    router.push(family.href);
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

  return (
    <section className="border-t-4 border-primary-500 bg-[#06172e] py-8 text-white sm:py-10 lg:py-12" aria-labelledby="engine-code-heading">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-0">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="engine-code-heading" className="text-[24px] font-extrabold leading-[1.08] tracking-tight sm:text-[30px] lg:text-[34px]">Find Replacement Engines By Engine Code or Vehicle</h2>
            <p className="mt-1.5 text-[13px] text-white/80 sm:text-[14px]">Search by engine code or vehicle model, then explore the matching engine family and applications.</p>
          </div>
          <Link href="/engines" className="hidden items-center gap-2 pb-1 text-[13px] font-extrabold text-white underline decoration-primary-400 underline-offset-4 hover:text-primary-300 sm:inline-flex sm:text-[14px]">
            View All Engine Families
            <Icon name="arrow-right" className="h-5 w-5" />
          </Link>
        </div>

        <div ref={searchContainerRef} className="relative mt-4 sm:mt-5">
          <label htmlFor="engine-family-search" className="sr-only">Search by engine code or vehicle</label>
          <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 text-ink-900 shadow-lg sm:px-5 sm:py-3">
            <Icon name="search" className="h-5 w-5 shrink-0 text-ink-500" />
            <input
              id="engine-family-search"
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={suggestionsOpen && Boolean(normalizedQuery)}
              aria-controls={suggestions.length ? "engine-family-search-options" : undefined}
              aria-activedescendant={activeSuggestion >= 0 && activeSuggestion < suggestions.length ? `engine-family-search-option-${activeSuggestion}` : undefined}
              autoComplete="off"
              value={query}
              onFocus={() => setSuggestionsOpen(Boolean(normalizedQuery))}
              onChange={(event) => {
                setQuery(event.target.value);
                setSuggestionsOpen(true);
                setActiveSuggestion(-1);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search by engine code or vehicle, e.g. B48B20A or BMW 320d"
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink-500 sm:text-[15px]"
            />
          </div>
          {suggestionsOpen && normalizedQuery && (
            <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_45px_rgba(0,0,0,0.28)] dark:border-white/10 dark:bg-[#0b1425]">
              {suggestions.length ? (
                <ul id="engine-family-search-options" role="listbox" aria-label="Engine family suggestions" className="max-h-80 overflow-y-auto p-1.5">
                  {suggestions.map((family, index) => (
                    <li
                      key={family.slug}
                      id={`engine-family-search-option-${index}`}
                      role="option"
                      aria-selected={activeSuggestion === index}
                      onMouseEnter={() => setActiveSuggestion(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectFamily(family)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition ${activeSuggestion === index ? "bg-blue-50 dark:bg-blue-400/20" : "hover:bg-slate-50 dark:hover:bg-white/10"}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-extrabold text-ink-900 dark:text-white">{family.brand} {family.code}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-ink-500 dark:text-slate-300">{[family.displacement, family.fuel].filter(Boolean).join(" ")}</span>
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold text-primary-700 dark:text-blue-300">View family</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p role="status" className="px-4 py-3 text-[12px] text-ink-600 dark:text-slate-300">No matching engine family or vehicle. Try another code or model.</p>
              )}
            </div>
          )}
        </div>

        {matches.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleFamilies.map((family) => <EngineFamilyCard key={family.slug} family={family} />)}
          </div>
        ) : (
          <p role="status" className="mt-5 rounded-xl border border-white/25 bg-white/5 px-4 py-7 text-center text-[13px] font-semibold text-white/85 sm:text-[14px]">
            No engine families or vehicle applications match that search.
          </p>
        )}

        <p className="mt-4 text-[12px] italic leading-5 text-white/75 sm:text-[13px]">An engine code alone does not confirm compatibility. Your supplier must check the exact specification for your vehicle before you buy.</p>
        <Link href="/engines" className="mt-4 inline-flex items-center gap-2 text-[13px] font-extrabold text-white underline decoration-primary-400 underline-offset-4 hover:text-primary-300 sm:hidden">
          View All Engine Families
          <Icon name="arrow-right" className="h-5 w-5" />
        </Link>
      </div>
    </section>
  );
}

