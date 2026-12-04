"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { useQuoteModal } from "@/components/quote/QuoteModal";
import type { ModelEngineApplication, ModelEngineCompatibilityData, ModelEngineFamily } from "@/lib/modelEngineCompatibility";

type Props = {
  data: ModelEngineCompatibilityData;
  brand: string;
  model: string;
  subject: string;
  artwork: { background: string; car: string };
};
type Stat = { label: string; value: string; icon: string };

const unique = <T,>(items: T[]) => [...new Set(items)];
const sizeLabel = (value: number) => value.toFixed(1) + "L";

function formatSizeRange(applications: ModelEngineApplication[]) {
  const litres = unique(applications.flatMap((application) => application.litres)).sort((a, b) => a - b);
  if (!litres.length) return "Not listed";
  if (litres.length === 1) return sizeLabel(litres[0]);
  return sizeLabel(litres[0]) + "–" + sizeLabel(litres[litres.length - 1]);
}

function formatYearSpan(applications: ModelEngineApplication[]) {
  const dated = applications.filter((application) => application.start !== null);
  if (!dated.length) return "Not listed";
  const start = Math.min(...dated.map((application) => application.start!));
  const isCurrent = dated.some((application) => application.current ?? application.end === null);
  const end = isCurrent ? "Present" : String(Math.max(...dated.map((application) => application.end ?? application.start!)));
  return start + "–" + end;
}

function formatRange(values: Array<number | null>, suffix = "") {
  const uniqueValues = unique(values.filter((value): value is number => typeof value === "number" && Number.isFinite(value))).sort((a, b) => a - b);
  if (!uniqueValues.length) return "Not listed";
  const low = uniqueValues[0];
  const high = uniqueValues[uniqueValues.length - 1];
  return (low === high ? String(low) : low + "–" + high) + suffix;
}

function formatFuel(applications: ModelEngineApplication[]) {
  const fuels = unique(applications.flatMap((application) => application.fuels));
  return fuels.length ? fuels.join(" / ") : "Not listed";
}

function fuelDisplayLabel(fuel: string) {
  return fuel === "Petrol mild hybrid" ? "PETROL / MHEV" : fuel.toUpperCase();
}

function familyQuoteNote(
  subject: string,
  family: ModelEngineFamily,
  applications: ModelEngineApplication[],
  generations: ModelEngineCompatibilityData["generations"],
) {
  const scopes = applications.map((application) => {
    const generation = generations.find((item) => item.id === application.generation);
    const generationName = generation ? generation.label : application.generation;
    const years = application.start === null
      ? "years not listed"
      : application.start + "–" + (application.current ?? application.end === null ? "present" : String(application.end ?? application.start));
    return generationName + " (" + years + "): " + application.badges;
  });
  return subject + " replacement engine enquiry for " + family.code + ". Recorded applications: " + scopes.join("; ") + ". Confirm the exact vehicle specification and included components with the supplier.";
}

function getStats(data: ModelEngineCompatibilityData): Stat[] {
  const applications = data.rows.flatMap((family) => family.applications);
  const allFuel = unique(applications.flatMap((application) => application.fuels));
  const fuelOrder = ["Diesel", "Diesel mild hybrid", "Petrol", "Petrol mild hybrid", "Plug-in hybrid", "Hybrid", "Electric", "LPG"];
  const fuelValue = fuelOrder.filter((fuel) => allFuel.includes(fuel)).join(", ").replace(/, ([^,]+)$/, " & $1");
  return [
    { label: data.engineFamilyStatLabel || "Engine Families", value: String(data.rows.length), icon: "cog" },
    { label: "Engine Size", value: formatSizeRange(applications), icon: "config" },
    { label: "Model Years", value: formatYearSpan(applications), icon: "calendar" },
    { label: "Output Range", value: formatRange(applications.flatMap((application) => [application.psMin, application.psMax]), " PS"), icon: "gauge" },
    { label: "Engine Options", value: fuelValue || "Not listed", icon: "fuel" },
  ];
}

function familyCellLabel(applications: ModelEngineApplication[]) {
  return unique(applications.map((application) => application.badges)).join("; ");
}

export default function ModelEngineCompatibility({ data, brand, model, subject, artwork }: Props) {
  const [generation, setGeneration] = useState("all");
  const filterId = useId();
  const { open } = useQuoteModal();
  const stats = useMemo(() => getStats(data), [data]);
  const families = useMemo(
    () => data.rows.map((family) => ({
      ...family,
      applications: family.applications.filter((application) => generation === "all" || application.generation === generation),
    })).filter((family) => family.applications.length > 0),
    [data.rows, generation],
  );
  const totalFamilies = data.rows.length;
  const entryLabel = data.engineFamilyStatLabel === "Engine Records"
    ? "engine records"
    : data.engineFamilyStatLabel === "Candidate Families"
      ? "candidate families"
      : "engine families";
  const quotePrefix = `${brand}-${model}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <section id="engine-compatibility" className="bg-[#edf4fd] py-5 dark:bg-[#070d19] sm:py-7">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#d2e0f0] bg-white shadow-[0_12px_32px_rgba(30,58,95,0.08)] dark:border-blue-200/10 dark:bg-[#0b1528] dark:shadow-[0_18px_42px_rgba(0,0,0,0.28)] sm:rounded-3xl">
          <header className="relative isolate overflow-hidden border-b border-blue-100/80 bg-[#eaf3fd] dark:border-white/10 dark:bg-[#091729]">
            <Image
              src={artwork.background}
              alt=""
              fill
              sizes="100vw"
              className="pointer-events-none object-cover object-center opacity-75 dark:opacity-25"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#eaf3fd]/95 via-[#eaf3fd]/85 to-[#d9e9f8]/35 dark:from-[#091729]/95 dark:via-[#091729]/85 dark:to-[#132a43]/55" />
            <div className="relative z-10 px-4 py-2 sm:px-6 sm:py-3 lg:px-7 lg:py-3">
              <div className="grid grid-cols-1 items-center gap-x-5 gap-y-1 lg:grid-cols-[minmax(0,1fr)_minmax(400px,42%)] lg:gap-x-6">
                <div className="relative min-w-0">
                  <div className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[58%] opacity-20 lg:hidden" aria-hidden="true">
                    <Image
                      src={artwork.car}
                      alt=""
                      fill
                      sizes="62vw"
                      className="object-contain object-right"
                    />
                  </div>
                  <div className="relative z-10">
                    <h2 className="text-[26px] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink-900 dark:text-white sm:text-[30px] lg:text-[34px]">{data.heading}</h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink-600 dark:text-white/75 sm:text-[15px]">{data.intro}</p>
                  </div>
                </div>

                <div className="ml-auto flex w-full items-end justify-between gap-3 lg:max-w-none">
                  <div className="relative hidden h-[120px] min-w-0 max-w-[330px] flex-1 lg:block">
                    <span aria-hidden="true" className="absolute bottom-1 left-[17%] z-0 h-2 w-[12%] rounded-[50%] bg-[#1c2e46]/35 blur-[4px]" />
                    <span aria-hidden="true" className="absolute bottom-1 left-[55%] z-0 h-2.5 w-[20%] rounded-[50%] bg-[#1c2e46]/35 blur-[5px]" />
                    <span aria-hidden="true" className="absolute bottom-1 left-[86%] z-0 h-2 w-[12%] rounded-[50%] bg-[#1c2e46]/35 blur-[4px]" />
                    <Image
                      src={artwork.car}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 330px, 58vw"
                      className="pointer-events-none z-10 object-contain object-bottom drop-shadow-[0_6px_16px_rgba(0,0,0,0.22)]"
                    />
                  </div>
                  <div className="relative z-10 flex shrink-0 justify-end">
                    <label htmlFor={filterId} className="sr-only">Filter {subject} engines by generation</label>
                    <div className="flex w-fit max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-[#0c1d35] px-2.5 py-2 text-white shadow-[0_8px_20px_rgba(10,32,63,0.24)] transition focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-[#edf5ff] dark:bg-[#0d2039] dark:focus-within:ring-offset-[#0b1528]">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 shrink-0 text-white/90">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
                      </svg>
                      <select
                        id={filterId}
                        value={generation}
                        onChange={(event) => setGeneration(event.target.value)}
                        className="w-[116px] max-w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent p-0 text-[12px] font-bold text-white outline-none focus-visible:ring-0"
                      >
                        <option value="all">All Generations</option>
                        {data.generations.map((item) => (
                          <option key={item.id} value={item.id}>{item.label} ({item.years})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <dl aria-label={`Full ${subject} engine coverage`} className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5 sm:mt-2 sm:gap-3">
                {stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={"flex min-w-0 items-center gap-2.5 rounded-2xl border border-white/90 bg-gradient-to-br from-white/55 via-[#eff7ff]/35 to-[#bbd9f9]/30 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_20px_rgba(39,102,169,0.16)] ring-1 ring-blue-100/50 backdrop-blur-xl backdrop-saturate-150 dark:border-white/20 dark:from-[#244363]/55 dark:via-[#183451]/45 dark:to-[#10213a]/55 dark:shadow-[0_8px_24px_rgba(0,0,0,0.24)] dark:ring-white/[0.04] sm:gap-3 sm:p-3.5 " + (index === 4 ? "col-span-2 md:col-span-1" : "")}
                  >
                    <Icon name={stat.icon} className="h-6 w-6 shrink-0 text-primary-600 dark:text-blue-300 sm:h-7 sm:w-7" />
                    <span aria-hidden="true" className="h-9 w-px shrink-0 bg-blue-300/70 dark:bg-white/20" />
                    <div className="flex min-w-0 flex-col">
                      <dt className="order-2 mt-1 text-[10px] leading-tight text-ink-600 dark:text-white/65 sm:text-[11px]">{stat.label}</dt>
                      <dd className={"order-1 font-extrabold leading-tight text-ink-900 dark:text-white " + (index === 0 ? "text-[22px] text-primary-700 dark:text-blue-300 sm:text-[28px]" : "text-[13px] sm:text-[16px]")}>{stat.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </header>

          <div className="bg-[#eaf3fd] px-3 pb-3 pt-1 dark:bg-[#0b1528] sm:px-5 sm:pb-5 sm:pt-2 lg:px-6 lg:pb-6">
          <div id="engine-family-table" role="region" aria-label={`${subject} fitted engines table; scroll horizontally to see all columns`} tabIndex={0} className="mt-1 max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[#cbd9ea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:border-white/10 dark:focus-visible:ring-offset-[#0b1528] sm:mt-2">
            <table className="w-full min-w-[660px] table-fixed border-collapse text-left md:min-w-[900px]">
              <colgroup>
                <col className="w-[100px] md:w-[130px]" />
                <col className="w-[100px] md:w-[140px]" />
                <col className="w-[132px] md:w-[180px]" />
                <col className="w-[110px] md:w-[155px]" />
                <col className="w-[110px] md:w-[155px]" />
                <col className="w-[110px] md:w-[140px]" />
              </colgroup>
              <thead className="bg-[#0c1d35] text-white dark:bg-[#112744]">
                <tr>
                  <th scope="col" className="whitespace-nowrap border-r border-white/10 bg-[#0c1d35] px-2 py-3 text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 last:border-r-0 dark:bg-[#112744] md:px-4 md:text-[11px]"><span className="inline-flex items-center gap-1.5 md:gap-2"><Icon name="cog" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />{data.engineCodeLabel || "Engine code"}</span></th>
                  <th scope="col" className="whitespace-nowrap border-r border-white/10 px-2 py-3 text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 last:border-r-0 md:px-4 md:text-[11px]"><span className="inline-flex items-center gap-1.5 md:gap-2"><Icon name="config" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />Engine size</span></th>
                  <th scope="col" className="whitespace-nowrap border-r border-white/10 px-2 py-3 text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 last:border-r-0 md:px-4 md:text-[11px]"><span className="inline-flex items-center gap-1.5 md:gap-2"><Icon name="box" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />Engine hub</span></th>
                  <th scope="col" className="whitespace-nowrap border-r border-white/10 px-2 py-3 text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 last:border-r-0 md:px-4 md:text-[11px]"><span className="inline-flex items-center gap-1.5 md:gap-2"><Icon name="fuel" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />Fuel</span></th>
                  <th scope="col" className="whitespace-nowrap border-r border-white/10 px-2 py-3 text-left text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 last:border-r-0 md:px-4 md:text-[11px]"><span className="inline-flex items-center justify-start gap-1.5 md:gap-2"><Icon name="calendar" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />Years</span></th>
                  <th scope="col" className="whitespace-nowrap px-2 py-3 text-left text-[10px] font-bold uppercase tracking-[0.04em] text-white/90 md:px-4 md:text-[11px]"><span className="inline-flex items-center justify-start gap-1.5 md:gap-2"><Icon name="gauge" className="h-3 w-3 shrink-0 md:h-4 md:w-4" />Output</span></th>
                </tr>
              </thead>
              <tbody>
                {families.map((family, index) => {
                  const variants = familyCellLabel(family.applications);
                  const size = formatSizeRange(family.applications);
                  const fuel = formatFuel(family.applications);
                  const years = formatYearSpan(family.applications);
                  const output = formatRange(family.applications.flatMap((application) => [application.psMin, application.psMax]), " PS");
                  const rowKey = family.id || family.code;
                  const quoteId = quotePrefix + "-engine-quote-" + rowKey.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                  const quoteNote = familyQuoteNote(subject, family, family.applications, data.generations);
                  const quoteEngine = {
                    brand,
                    code: family.code,
                    displacement: size,
                    fuel,
                  };
                  const base = index % 2 === 0 ? "bg-[#edf5fd] dark:bg-[#0b1628]" : "bg-[#dfeefa] dark:bg-[#0d1a2d]";
                  return (
                    <tr key={rowKey} className={"group transition-colors hover:bg-blue-50/80 dark:hover:bg-blue-400/[0.08] " + base}>
                      <th scope="row" title={variants} aria-label={family.code + (variants ? ", applications " + variants : "")} className={"whitespace-nowrap border-r border-t border-[#cbd9e8]/55 px-2 py-1.5 text-[12px] font-extrabold text-primary-700 last:border-r-0 dark:border-white/[0.1] dark:text-blue-300 md:px-4"}>
                        {family.hubStatus === "existing-record" && family.hubHref ? (
                          <Link href={family.hubHref} aria-label={`View ${family.code} engine page`} className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:focus-visible:ring-blue-300">
                            {family.code}
                          </Link>
                        ) : family.code}
                      </th>
                      <td className="whitespace-nowrap border-r border-t border-[#cbd9e8]/55 px-2 py-1.5 text-[11px] text-ink-800 last:border-r-0 dark:border-white/[0.1] dark:text-white/80 md:px-4 md:text-[12px]">{size}</td>
                      <td className="border-r border-t border-[#cbd9e8]/55 px-2 py-1.5 text-[11px] last:border-r-0 dark:border-white/[0.1] md:px-4 md:text-[12px]">
                        {family.hubStatus === "existing-record" && family.hubHref ? (
                          <Link href={family.hubHref} className="inline-flex items-center gap-1.5 font-bold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300">
                            Explore {family.code}<Icon name="arrow-right" className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <div className="flex flex-col items-start gap-0.5">
                            <button
                              id={quoteId}
                              type="button"
                              onClick={() => open({ engine: quoteEngine, note: quoteNote, returnFocusId: quoteId })}
                              className="inline-flex items-center gap-1.5 font-bold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300"
                            >
                              Request a quote<Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-[10px] text-ink-500 dark:text-white/50">Hub pending</span>
                          </div>
                        )}
                      </td>
                      <td className="border-r border-t border-[#cbd9e8]/55 px-2 py-1.5 text-[11px] text-ink-800 last:border-r-0 dark:border-white/[0.1] dark:text-white/80 md:px-4 md:text-[12px]">
                        {unique(family.applications.flatMap((application) => application.fuels)).length
                          ? <div className="flex flex-wrap items-center gap-x-2 gap-y-1 md:gap-3">
                            {unique(family.applications.flatMap((application) => application.fuels)).map((fuelType) => (
                              <span key={fuelType} className="inline-flex items-center gap-2">
                                <span aria-hidden="true" className={"h-2.5 w-2.5 shrink-0 rounded-full " + (fuelType.toLowerCase().includes("diesel") ? "bg-orange-500" : "bg-emerald-500")} />
                                {fuelDisplayLabel(fuelType)}
                              </span>
                            ))}
                          </div>
                          : <span className="text-ink-500 dark:text-white/50">Not listed</span>}
                      </td>
                      <td className="whitespace-nowrap border-r border-t border-[#cbd9e8]/55 px-2 py-1.5 text-left text-[11px] font-medium tabular-nums text-ink-800 last:border-r-0 dark:border-white/[0.1] dark:text-white/80 md:px-4 md:text-[12px]">{years}</td>
                      <td className="whitespace-nowrap border-t border-[#cbd9e8]/55 px-2 py-1.5 text-left text-[11px] font-medium tabular-nums text-ink-800 dark:border-white/[0.1] dark:text-white/80 md:px-4 md:text-[12px]">{output}</td>
                    </tr>
                  );
                })}
                {families.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-6 text-center text-[13px] text-ink-600 dark:text-white/65">No recorded engine families for this generation.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 px-2 py-3 sm:flex-row sm:px-3">
            <p aria-live="polite" className="text-center text-[11px] text-ink-600 dark:text-white/60">
              Showing {families.length} of {totalFamilies} {entryLabel}{generation === "all" ? "" : " in the selected generation"}.
            </p>
            <p className="text-center text-[11px] text-ink-500 dark:text-white/45 sm:hidden">Swipe the table to see all columns.</p>
            <Link href="#engine-family-table" onClick={() => setGeneration("all")} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white/80 px-5 py-2.5 text-[13px] font-extrabold text-primary-700 shadow-[0_4px_14px_rgba(30,64,175,0.08)] transition hover:border-primary-400 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:border-blue-300/20 dark:bg-blue-400/[0.07] dark:text-blue-300 dark:hover:border-blue-300/40 dark:hover:bg-blue-400/[0.13] dark:focus-visible:ring-offset-[#0b1528]">
              View all {totalFamilies} {entryLabel}<Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>

          <p className="border-t border-blue-100/80 pt-3 text-[11px] leading-relaxed text-ink-600 dark:border-white/10 dark:text-white/60 sm:text-[12px]">{data.notes}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
