"use client";

import Link from "next/link";
import { useQuoteModal } from "@/components/quote/QuoteModal";
import Icon from "@/components/Icon";
import type { BrandRolloutPriceGuide } from "@/lib/brandRollout";
import type { Bmw1SeriesCompatibility } from "@/lib/bmw1SeriesModelUpdate";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

function applicationSummary(family: Bmw1SeriesCompatibility["rows"][number] | undefined, data: Bmw1SeriesCompatibility) {
  if (!family) return "BMW 1 Series application; confirm the exact specification with your supplier.";
  return family.applications.map((application) => {
    const generation = data.generations.find((item) => item.id === application.generation);
    const generationName = generation ? generation.label : application.generation;
    const end = application.end === null ? "present" : String(application.end);
    return generationName + " (" + application.start + "–" + end + "): " + application.badges;
  }).join("; ");
}

export default function Bmw1SeriesPriceGuide({ data, compatibility }: { data: BrandRolloutPriceGuide; compatibility: Bmw1SeriesCompatibility }) {
  const { open } = useQuoteModal();

  return (
    <section id="engine-price-guide" className="bg-[#f4f7fb] py-5 dark:bg-[#080e1b] sm:py-7">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <h2 className="text-[24px] font-extrabold leading-tight tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{data.heading}</h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-600 dark:text-white/65">{data.intro}</p>

        <div role="region" aria-label="BMW 1 Series replacement engine price guide; scroll horizontally to see all columns" tabIndex={0} className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="bg-navy-900 text-white">
              <tr>
                {data.columns.map((column) => <th key={column} scope="col" className="whitespace-nowrap px-4 py-3 text-[11px] font-bold sm:text-[12px]">{column}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, index) => {
                const approved = row.status === "Approved" && typeof row.used === "number" && row.used > 0 && typeof row.reconditioned === "number" && row.reconditioned > 0;
                const family = compatibility.rows.find((item) => item.code === row.engine);
                const applications = applicationSummary(family, compatibility);
                const quoteId = "bmw1-series-price-quote-" + row.id.toLowerCase().replace(/[^a-z0-9-]/g, "-");
                const quoteNote = "BMW 1 Series " + row.engine + " replacement engine enquiry. Recorded applications: " + applications + ". Confirm the exact vehicle specification, price and included components with the supplier.";
                const quoteEngine = {
                  brand: "BMW",
                  code: row.engine,
                  displacement: family ? Array.from(new Set(family.applications.flatMap((application) => application.litres))).sort((a, b) => a - b).map((value) => value.toFixed(1) + "L").join(" / ") : undefined,
                  fuel: family ? Array.from(new Set(family.applications.flatMap((application) => application.fuels))).join(" / ") : undefined,
                };
                return (
                  <tr key={row.id} className={index % 2 ? "bg-[#f6f9fd] dark:bg-white/[0.035]" : "bg-white dark:bg-white/[0.015]"}>
                    <th scope="row" className="border-t border-line px-4 py-2.5 text-[12px] font-extrabold text-ink-900 dark:border-white/10 dark:text-white">
                      {row.href ? <Link href={row.href} className="text-primary-700 decoration-primary-400 underline-offset-4 hover:underline dark:text-blue-300">{row.engine}</Link> : row.engine}
                    </th>
                    <td className="border-t border-line px-4 py-2.5 text-[12px] text-ink-700 dark:border-white/10 dark:text-white/75">{approved ? gbp.format(row.used as number) : "Request a quote"}</td>
                    <td className="border-t border-line px-4 py-2.5 text-[12px] text-ink-700 dark:border-white/10 dark:text-white/75">{approved ? gbp.format(row.reconditioned as number) : "Request a quote"}</td>
                    <td className="border-t border-line px-4 py-2.5 text-[12px] text-ink-600 dark:border-white/10 dark:text-white/65">
                      {approved ? row.note : (
                        <button
                          id={quoteId}
                          type="button"
                          onClick={() => open({ engine: quoteEngine, note: quoteNote, returnFocusId: quoteId })}
                          className="inline-flex items-center gap-1.5 font-bold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300"
                        >
                          Request a model-specific quote<Icon name="arrow-right" className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-500 dark:text-white/50">{data.footnote}</p>
      </div>
    </section>
  );
}
