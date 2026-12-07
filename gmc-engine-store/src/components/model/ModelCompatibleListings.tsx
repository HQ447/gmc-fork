import Image from "next/image";
import Link from "next/link";
import Icon from "../Icon";
import type { ListingReference } from "@/lib/listingRelationships";
import { engineHubHref, engineBrandSlugFor } from "@/lib/engineRoutes";

type Props = { brand: string; model: string; listings: ListingReference[]; headerImage?: string };

export default function ModelCompatibleListings({ brand, model, listings, headerImage }: Props) {
  const groups = new Map<string, ListingReference[]>();
  for (const listing of listings) {
    const group = groups.get(listing.engineCode) ?? [];
    group.push(listing);
    groups.set(listing.engineCode, group);
  }

  return (
    <section id="compatible-engine-listings" className="bg-[#f4f7fb] py-4 dark:bg-[#080e1b] sm:py-5">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
       <div className="overflow-hidden rounded-[26px] border border-[#d8e4f2] bg-gradient-to-br from-white via-[#f3f8ff] to-[#e6f1fc] p-4 dark:border-white/10 dark:from-[#101d32] dark:via-[#0d192c] dark:to-[#0b1424] sm:p-6">
        <header className="relative isolate mb-4 overflow-hidden sm:mb-5">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-60 w-[34%] rotate-[-18deg] rounded-[50%] border-[8px] border-blue-200/25 bg-gradient-to-br from-blue-100/30 to-transparent dark:border-blue-500/10 dark:from-blue-900/20" />
          {headerImage && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[38%] opacity-20 sm:opacity-35 lg:w-[42%] lg:opacity-100">
              <Image
                src={headerImage}
                alt=""
                fill
                sizes="(max-width: 1023px) 38vw, 500px"
                className="object-contain object-right"
              />
            </div>
          )}
          <div className="relative z-10 max-w-[55%] max-lg:max-w-[75%] max-sm:max-w-full">
            <h2 className="max-w-[560px] text-[24px] font-extrabold leading-[1.08] tracking-[-0.035em] text-ink-900 dark:text-white sm:text-[30px] lg:text-[34px]">
              {brand} {model} compatible <span className="text-primary-700 dark:text-blue-300">engine listings</span>
            </h2>
            <p className="mt-2 max-w-[590px] text-[12px] leading-relaxed text-ink-600 dark:text-white/65 sm:text-[13px]">
              Browse the live application listings currently matched to this model. Check the exact engine code, chassis and specification before ordering.
            </p>
          </div>
        </header>

        {groups.size ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {[...groups.entries()].map(([engineCode, items]) => (
              <details key={engineCode} className="group relative overflow-hidden rounded-xl border border-white/90 bg-gradient-to-br from-white/80 via-white/65 to-blue-50/50 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_22px_rgba(37,70,112,0.075)] backdrop-blur-2xl backdrop-saturate-150 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_16px_28px_rgba(37,70,112,0.12)] open:border-blue-200 open:from-white/90 open:to-blue-50/70 dark:border-white/15 dark:from-[#192b45]/80 dark:via-[#12223a]/75 dark:to-[#0e1b30]/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_14px_28px_rgba(0,0,0,0.22)] dark:hover:border-blue-300/30 dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_18px_34px_rgba(0,0,0,0.3)] dark:open:border-blue-300/25 dark:open:from-[#192b45]/90 dark:open:to-[#10213a]/90">
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:via-blue-200/40" />
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-bold text-ink-900 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:text-white dark:focus-visible:ring-offset-[#0c172a] [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-1.5 px-1 py-1">
                    {engineBrandSlugFor(items[0].engineSlug) ? <Link href={engineHubHref(items[0].engineSlug)} className="text-[14px] font-extrabold text-ink-900 underline-offset-4 hover:text-primary-700 hover:underline focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-white dark:hover:text-blue-300">{engineCode}</Link> : <span className="text-[14px] font-extrabold text-ink-900 dark:text-white">{engineCode}</span>}
                    <span className="text-[13px] font-medium text-ink-600 dark:text-white/70">({items.length} listings)</span>
                  </span>
                  <Icon name="chevron-down" className="h-4 w-4 shrink-0 text-primary-600 transition-transform duration-200 group-open:rotate-180 dark:text-blue-300" />
                </summary>
                <ul className="mt-3 divide-y divide-[#e9eef5]/90 border-t border-[#e9eef5]/90 pt-1 dark:divide-white/[0.08] dark:border-white/[0.08]">
                  {items.map((listing) => (
                    <li key={listing.href} className="flex flex-col gap-1.5 py-2.5 first:pt-2 last:pb-1 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                      <Link href={listing.href} className="text-[12.5px] font-semibold leading-snug text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300">
                        {listing.fitments[0] || listing.title}
                      </Link>
                      <span className="whitespace-nowrap self-start rounded-full border border-[#e5ebf3] bg-white/55 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-500 dark:border-white/10 dark:bg-white/[0.045] dark:text-white/55">{/recon/i.test(listing.condition) ? "Reconditioned" : "Used"}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-[#cbd7e6] bg-white/70 px-4 py-6 text-[13px] text-ink-500 dark:border-white/15 dark:bg-white/[0.025] dark:text-white/55">No live listing pages could be matched confidently to this model in the current catalogue.</p>
        )}
       </div>
      </div>
    </section>
  );
}
