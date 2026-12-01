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
    <section id="compatible-engine-listings" className="bg-white py-6 dark:bg-[#070c18] sm:py-8">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-[24px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{brand} {model} compatible engine listings</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500 dark:text-white/60">Browse the live application listings currently matched to this model. Check the exact engine code, chassis and specification before ordering.</p>
        </div>

        {groups.size ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...groups.entries()].map(([engineCode, items]) => (
              <details key={engineCode} className="group rounded-xl border border-line bg-[#f7f9fc] p-4 open:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:open:bg-white/[0.05]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-ink-900 marker:hidden dark:text-white [&::-webkit-details-marker]:hidden">
                  <span>{engineCode} <span className="font-medium text-ink-500 dark:text-white/55">({items.length} listings)</span></span>
                  <Icon name="chevron-down" className="h-4 w-4 shrink-0 text-primary-600 transition-transform duration-200 group-open:rotate-180 dark:text-primary-400" />
                </summary>
                <ul className="mt-3 divide-y divide-line dark:divide-white/10">
                  {items.map((listing) => (
                    <li key={listing.href} className="py-2 first:pt-0 last:pb-0">
                      <Link href={listing.href} className="text-[12.5px] font-semibold leading-snug text-primary-700 hover:underline dark:text-primary-400">
                        {listing.fitments[0] || listing.title}
                      </Link>
                      <span className="ml-2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide text-ink-400 dark:text-white/40">{/recon/i.test(listing.condition) ? "Reconditioned" : "Used"}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-line px-4 py-6 text-[13px] text-ink-500 dark:border-white/15 dark:text-white/55">No live listing pages could be matched confidently to this model in the current catalogue.</p>
        )}
      </div>
    </section>
  );
}
