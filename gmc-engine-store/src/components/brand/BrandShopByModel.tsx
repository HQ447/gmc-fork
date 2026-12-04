"use client";

import Link from "next/link";
import Icon from "../Icon";
import type { BrandPageData } from "@/lib/brand";

type Data = BrandPageData["shopByModel"];
type Model = Data["models"][number];

const MERCEDES_ORDER = ["A-Class", "C-Class", "E-Class", "S-Class", "GLA", "GLC", "G-Class", "Sprinter"];

function ModelCard({ model }: { model: Model }) {
  return (
    <Link href={model.href} className="group relative flex min-h-[168px] flex-col rounded-xl border border-line bg-white p-3 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-card-hover dark:border-white/10 dark:bg-[#0b1528] dark:hover:border-primary-400/50 dark:hover:bg-[#101e33] sm:min-h-[190px] sm:p-3.5">
      <div className="flex h-[86px] items-center justify-center sm:h-[112px]">
        <img src={model.image} alt={`${model.name} vehicle`} loading="lazy" className="vehicle-cutout h-full w-full object-contain" />
      </div>
      <div className="mt-auto flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-extrabold text-ink-900 dark:text-white">{model.name}</h3>
          <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-white/60">{model.chassis || model.families}</p>
        </div>
        <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-primary-300 text-primary-600 transition group-hover:bg-primary-600 group-hover:text-white dark:border-primary-400/40 dark:text-primary-300"><Icon name="arrow-right" className="h-4 w-4" /></span>
      </div>
    </Link>
  );
}

export default function BrandShopByModel({ data, brand }: { data: Data; brand: string }) {
  const isMercedes = brand.toLowerCase().includes("mercedes");
  const allModels = isMercedes
    ? [...data.models].sort((a, b) => {
        const ai = MERCEDES_ORDER.indexOf(a.name);
        const bi = MERCEDES_ORDER.indexOf(b.name);
        return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      })
    : data.models;
  return (
    <section id="shop-by-model" className="scroll-mt-20 bg-[#f4f7fb] py-5 dark:bg-[#070c18] sm:py-8">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[24px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[28px]">Find {brand}  Replacement Engines By Model</h2>
            <p className="mt-1 text-[13px] text-ink-500 dark:text-white/65">{data.subtitle}</p>
          </div>
          <span className="text-[12px] font-semibold text-ink-500 dark:text-white/55">{allModels.length} model pages</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 lg:grid-cols-4 lg:gap-4">
          {allModels.map((model) => <ModelCard key={model.name} model={model} />)}
        </div>

      </div>
    </section>
  );
}
