"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "../Icon";
import type { ModelPageData } from "@/lib/model";

type Data = ModelPageData["engineTable"];
type Row = Data["rows"][number] & { variantHref?: string; codeHref?: string; engineHref?: string };
type TableData = Omit<Data, "rows"> & { rows: Row[] };

export default function ModelEngineTable({ data }: { data: TableData }) {
  const [gen, setGen] = useState(data.generations[0]);
  const rows = gen === data.generations[0] ? data.rows : data.rows.filter((row) => row.gen === gen);

  return (
    <section className="bg-[#edf3fa] py-6 dark:bg-[#070d19] sm:py-9">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#d8e2ef] bg-white shadow-[0_12px_32px_rgba(30,58,95,0.08)] dark:border-blue-200/10 dark:bg-[#0b1528] dark:shadow-[0_18px_42px_rgba(0,0,0,0.28)]">
          <div className="flex flex-col gap-4 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-[24px] font-extrabold leading-tight tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{data.title}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-white/60">{data.subtitle}</p>
            </div>
            <div className="-mx-4 -my-1 flex snap-x gap-2 overflow-x-auto px-4 py-1 no-scrollbar sm:mx-0 sm:my-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0">
              {data.generations.map((generation) => (
                <button key={generation} type="button" onClick={() => setGen(generation)} className={`shrink-0 snap-start whitespace-nowrap rounded-lg px-4 py-2.5 text-[12px] font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b1528] sm:text-[13px] ${gen === generation ? "bg-primary-700 text-white shadow-[0_5px_14px_rgba(37,99,235,0.22)] hover:bg-primary-800 dark:bg-primary-600 dark:hover:bg-primary-500" : "border border-[#dce5f0] bg-[#f8fafd] text-ink-700 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-800 dark:border-white/10 dark:bg-white/[0.035] dark:text-white/75 dark:hover:border-blue-300/30 dark:hover:bg-blue-400/10 dark:hover:text-white"}`}>
                  {generation}
                </button>
              ))}
            </div>
          </div>

        <div className="max-w-full overflow-x-auto overscroll-x-contain border-y border-[#e5ebf3] dark:border-white/[0.08]">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead className="bg-[#0c1d35] text-white dark:bg-[#112744]">
              <tr>
                {data.columns.map((column) => <th key={column} className={`whitespace-nowrap px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.07em] text-white/85 sm:px-5 sm:text-[11px] ${column === "Years" || column === "Output" ? "text-right" : "text-left"}`}>{column}</th>)}
                <th className="whitespace-nowrap px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.07em] text-white/85 sm:px-5 sm:text-[11px]">View Engine</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.gen}-${row.variant}-${row.code}-${index}`} className={`transition-colors ${index % 2 ? "bg-[#f8fafd] dark:bg-[#0d1a2d]" : "bg-white dark:bg-[#0b1628]"} hover:bg-blue-50/80 dark:hover:bg-blue-400/[0.08]`}>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 text-[12.5px] dark:border-white/[0.06] sm:px-5">
                    {row.variantHref ? <Link href={row.variantHref} className="font-extrabold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline dark:text-blue-300">{row.variant}</Link> : <span className="font-extrabold text-ink-900 dark:text-white">{row.variant}</span>}
                  </td>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 text-[12.5px] dark:border-white/[0.06] sm:px-5">
                    {row.codeHref ? <Link href={row.codeHref} className="font-mono font-semibold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline dark:text-blue-300">{row.code}</Link> : <span className="font-mono text-ink-700 dark:text-white/75">{row.code}</span>}
                  </td>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 text-[12.5px] dark:border-white/[0.06] sm:px-5">
                    {row.engineHref ? <Link href={row.engineHref} className="font-semibold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline dark:text-blue-300">{row.page.toLowerCase().includes("pending") ? "View matching listing" : row.page}</Link> : <span className="text-ink-400 dark:text-white/40">{row.page}</span>}
                  </td>
                  <td className="border-t border-[#e9eef5] px-4 py-3 text-[12px] text-ink-700 dark:border-white/[0.06] dark:text-white/75 sm:px-5"><span className="inline-flex items-center gap-2 rounded-full border border-[#e5ebf3] bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide dark:border-white/10 dark:bg-white/[0.035]"><span className={`h-1.5 w-1.5 rounded-full ${row.fuel === "Petrol" ? "bg-emerald-500" : "bg-orange-400"}`} />{row.fuel}</span></td>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 text-right text-[12px] font-medium tabular-nums text-ink-700 dark:border-white/[0.06] dark:text-white/75 sm:px-5">{row.years}</td>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 text-right text-[12px] font-medium tabular-nums text-ink-700 dark:border-white/[0.06] dark:text-white/75 sm:px-5">{row.output}</td>
                  <td className="whitespace-nowrap border-t border-[#e9eef5] px-4 py-3 dark:border-white/[0.06] sm:px-5">
                    {row.engineHref ? <Link href={row.engineHref} className="inline-flex items-center gap-1.5 rounded-md text-[12px] font-bold text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300">View engine <Icon name="arrow-right" className="h-3.5 w-3.5" /></Link> : <span className="text-[12px] text-ink-400 dark:text-white/40">No page available</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:px-6">
          <p className="text-center text-[11px] text-ink-500 dark:text-white/45">{rows.length} engines — scroll for more</p>
          <Link href={data.viewAllHref} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-[#f8fbff] px-5 py-3 text-[13px] font-bold text-primary-700 shadow-[0_4px_14px_rgba(30,64,175,0.08)] transition duration-200 hover:border-primary-400 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:border-blue-300/20 dark:bg-blue-400/[0.07] dark:text-blue-300 dark:shadow-[0_0_20px_rgba(37,99,235,0.08)] dark:hover:border-blue-300/40 dark:hover:bg-blue-400/[0.13] dark:focus-visible:ring-offset-[#0b1528]">
            {data.viewAllText} <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
}
