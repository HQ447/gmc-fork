"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Icon from "../Icon";
import { useQuoteModal, type QuoteOptions } from "@/components/quote/QuoteModal";
import type { ModelPageData } from "@/lib/model";

type Data = ModelPageData["faqs"];
type Related = ModelPageData["related"];

type Props = {
  data: Data;
  related: Related;
  artwork?: string;
  fitmentOptions?: QuoteOptions;
  fitmentHeading?: string;
};

export default function ModelFaqs({ data, related, artwork, fitmentOptions, fitmentHeading }: Props) {
  const [open, setOpen] = useState<Set<number>>(new Set([0]));
  const { open: openQuote } = useQuoteModal();
  const toggle = (index: number) => setOpen((previous) => { const next = new Set(previous); next.has(index) ? next.delete(index) : next.add(index); return next; });

  return (
    <section id="model-faqs" className="bg-gradient-to-b from-[#f5f8fd] to-white py-3 dark:from-[#080e1a] dark:to-[#070c18] sm:py-4">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[26px] border border-[#dce5f0] bg-white/95 shadow-[0_14px_36px_rgba(25,50,84,0.07)] dark:border-white/10 dark:bg-[#0d1729]/95 dark:shadow-[0_20px_42px_rgba(0,0,0,0.24)] sm:rounded-[30px]">
          {artwork && (
            <div aria-hidden="true" className="pointer-events-none absolute left-0 top-16 z-0 h-48 w-[35%] overflow-hidden sm:top-16 sm:h-64 sm:w-[30%] lg:top-16 lg:h-72 lg:w-[27%]">
              <Image
                src={artwork}
                alt=""
                fill
                sizes="(max-width: 639px) 35vw, 320px"
                loading="eager"
                className="object-cover object-[48%_center] opacity-35 mix-blend-multiply [mask-image:linear-gradient(to_right,black_20%,transparent_100%)] dark:opacity-25 dark:mix-blend-screen"
              />
            </div>
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-white/10 via-white/75 to-white dark:from-[#0d1729]/10 dark:via-[#0d1729]/75 dark:to-[#0d1729]" />

          <div className="relative z-10 grid gap-4 p-4 sm:gap-5 sm:p-5 lg:grid-cols-[0.72fr_1.55fr] lg:gap-8 lg:p-6">
            <div className="lg:pt-1">
              <h2 className="max-w-[320px] text-[24px] font-extrabold leading-[1.08] tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{data.title}</h2>
              <p className="mt-2.5 max-w-[340px] text-[12px] leading-relaxed text-ink-500 dark:text-white/65">
                Use your full engine code and vehicle details when confirming an application with a supplier.
              </p>
            </div>
            <div className="space-y-2">
              {data.items.map((item, index) => {
                const isOpen = open.has(index);
                const panelId = `model-faq-panel-${index}`;
                return (
                  <div key={item.q} className={`overflow-hidden rounded-xl border transition duration-200 ${isOpen ? "border-blue-200 bg-gradient-to-br from-[#f4f8ff] to-[#eaf3ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-blue-300/25 dark:from-blue-400/[0.11] dark:to-blue-500/[0.055]" : "border-[#e5ebf2] bg-white/75 hover:border-blue-200/80 dark:border-white/[0.09] dark:bg-white/[0.035] dark:hover:border-blue-300/20"}`}>
                    <h3>
                      <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(index)} className="flex min-h-12 w-full items-center justify-between gap-4 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset sm:px-4">
                        <span className="text-[12.5px] font-bold leading-snug text-ink-900 dark:text-white">{item.q}</span>
                        <Icon name={isOpen ? "minus" : "plus"} className="h-4 w-4 shrink-0 text-primary-600 dark:text-blue-300" />
                      </button>
                    </h3>
                    <div id={panelId} aria-hidden={!isOpen} className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <p className="px-3.5 pb-3 text-[12px] leading-relaxed text-ink-600 dark:text-white/65 sm:px-4">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 border-t border-[#e7edf4] bg-white/80 px-4 py-3 dark:border-white/[0.09] dark:bg-[#0d1729]/75 sm:px-5 sm:py-4 lg:px-6">
            <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-[17px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[19px]">{related.title}</h3>
              <p className="text-[10.5px] text-ink-500 dark:text-white/55">Explore other model engine guides</p>
            </div>
            <nav aria-label={related.title} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {related.models.map((model) => {
                const all = "all" in model && model.all;
                return (
                  <Link key={model.href} href={model.href} className="group flex min-h-10 min-w-0 items-center justify-between gap-3 rounded-xl border border-white/90 bg-gradient-to-r from-white/85 to-blue-50/55 px-3 py-2 text-[11.5px] font-bold text-ink-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_rgba(37,70,112,0.05)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-primary-700 dark:border-white/10 dark:from-[#14233a]/85 dark:to-[#101c30]/80 dark:text-white/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] dark:hover:border-blue-300/25 dark:hover:text-blue-200">
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon name={all ? "star" : "car"} className="h-3.5 w-3.5 shrink-0 text-primary-600/75 dark:text-blue-300/80" />
                      <span className="truncate">{model.name}</span>
                    </span>
                    <Icon name="chevron-right" className="h-3.5 w-3.5 shrink-0 text-ink-400 transition group-hover:translate-x-0.5 group-hover:text-primary-600 dark:text-white/45 dark:group-hover:text-blue-300" />
                  </Link>
                );
              })}
            </nav>

            {fitmentOptions && (
              <div id="supplier-quote" className="relative mt-3 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#08162c] via-[#10284a] to-[#102f5c] px-4 py-3.5 text-white shadow-[0_10px_24px_rgba(8,25,52,0.18)] dark:border-white/10 dark:from-[#07101f] dark:via-[#0b1b32] dark:to-[#10264a] sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_50%,rgba(59,130,246,0.26),transparent_48%)]" />
                <div className="relative min-w-0">
                  <h4 className="text-[16px] font-extrabold leading-tight tracking-tight sm:text-[18px]">{fitmentHeading || "Find the right engine for your vehicle"}</h4>
                  <p className="mt-1 text-[11px] text-white/65">Start with your vehicle registration.</p>
                </div>
                <button id="bmw1-series-faq-fitment" type="button" onClick={() => openQuote(fitmentOptions)} className="relative mt-3 inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-[12px] font-bold text-white shadow-[0_8px_18px_rgba(37,99,235,0.28)] transition hover:bg-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#10284a] sm:mt-0 sm:w-auto">
                  <Icon name="search" className="h-4 w-4" /> Check Fitment by Reg
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
