import Link from "next/link";
import Icon from "../Icon";
import type { ListingReference } from "@/lib/listingRelationships";

export default function ModelCompatibleListings({ brand, model, listings }: { brand: string; model: string; listings: ListingReference[] }) {
  const groups = new Map<string, ListingReference[]>();
  for (const listing of listings) {
    const group = groups.get(listing.engineCode) ?? [];
    group.push(listing);
    groups.set(listing.engineCode, group);
  }

  return (
    <section id="compatible-engine-listings" className="bg-[#f7f9fc] py-7 dark:bg-[#080e1b] sm:py-9">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-[24px] font-extrabold leading-tight tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{brand} {model}  Compatible Engine Listings</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-500 dark:text-white/60">Browse the live application listings currently matched to this model. Check the exact engine code, chassis and specification before ordering.</p>
        </div>

        {groups.size ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...groups.entries()].map(([engineCode, items]) => (
              <details key={engineCode} className="group overflow-hidden rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-[0_5px_18px_rgba(30,58,95,0.045)] transition duration-200 hover:border-blue-300/80 hover:shadow-[0_12px_30px_rgba(30,58,95,0.09)] open:border-blue-200 open:bg-white dark:border-blue-200/10 dark:bg-[#0c172a] dark:hover:border-blue-300/25 dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.2)] dark:open:border-blue-300/20 dark:open:bg-[#0d1b30]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-bold text-ink-900 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:text-white dark:focus-visible:ring-offset-[#0c172a] [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-2 font-mono text-[13px] font-extrabold text-primary-800 dark:border-blue-300/15 dark:bg-blue-400/[0.08] dark:text-blue-200">{engineCode}</span>
                    <span className="text-[12px] font-medium text-ink-500 dark:text-white/55">({items.length} listings)</span>
                  </span>
                  <Icon name="chevron-down" className="h-4 w-4 shrink-0 text-primary-600 transition-transform duration-200 group-open:rotate-180 dark:text-blue-300" />
                </summary>
                <ul className="mt-3 divide-y divide-[#e9eef5] border-t border-[#e9eef5] pt-1 dark:divide-white/[0.07] dark:border-white/[0.07]">
                  {items.map((listing) => (
                    <li key={listing.href} className="flex flex-col gap-1.5 py-2.5 first:pt-2 last:pb-1 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                      <Link href={listing.href} className="text-[12.5px] font-semibold leading-snug text-primary-700 decoration-primary-400 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:text-blue-300">
                        {listing.fitments[0] || listing.title}
                      </Link>
                      <span className="whitespace-nowrap self-start rounded-full border border-[#e5ebf3] bg-[#f8fafd] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-500 dark:border-white/10 dark:bg-white/[0.035] dark:text-white/55">{/recon/i.test(listing.condition) ? "Reconditioned" : "Used"}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-[#cbd7e6] bg-white/70 px-4 py-6 text-[13px] text-ink-500 dark:border-white/15 dark:bg-white/[0.025] dark:text-white/55">No live listing pages could be matched confidently to this model in the current catalogue.</p>
        )}
      </div>
    </section>
  );
}
