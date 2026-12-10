import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Engine Buying Guides & Advice | ENGINED",
  description: "Practical guidance on engine types, supplier quotes, compatibility and warranties before buying a replacement engine.",
  alternates: { canonical: "/blog" },
};

const guides = [
  {
    href: "/engine-types",
    title: "Used, Reconditioned And Rebuilt Engines Explained",
    excerpt: "Compare engine condition descriptions, parts records, warranty expectations and prices before you buy.",
    image: "/images/brand-page/mercedes-used-engine-workshop-v2.png",
    alt: "Replacement engine prepared for inspection in a workshop",
  },
  {
    href: "/compare-engine-quotes",
    title: "Compare Engine Quotes",
    excerpt: "Compare specification, parts, warranty, VAT, delivery and exchange conditions alongside the price.",
    image: "/images/homepage/how-it-works/how-it-works-quotes.png",
    alt: "Illustration of engine inspection reports used to compare supplier quotes",
  },
  {
    href: "/engine-compatibility",
    title: "Check Engine Compatibility",
    excerpt: "Learn why an engine code alone cannot confirm fitment and what details your supplier should check.",
    image: "/images/engines/bmw/bmw-donor-engine-compatibility-engine.webp",
    alt: "BMW donor engine components shown for an engine compatibility check",
  },
  {
    href: "/warranty",
    title: "Understand Supplier Warranties",
    excerpt: "Review warranty periods, exclusions and claim requirements, including fitting conditions and statutory rights.",
    image: "/images/brand-page/mercedes-guidance-workshop-v2.png",
    alt: "Car being checked with its bonnet open in a workshop",
  },
];

export default function BlogPage() {
  return (
    <main id="main-content" className="min-h-screen bg-[#f7f9fc] dark:bg-[#070c18]">
      <section className="navy-panel">
        <div className="mx-auto max-w-content px-3 py-4 sm:py-5 lg:px-0 lg:py-6">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-primary-400">ENGINED · Advice</p>
          <h1 className="mt-1 text-[32px] font-extrabold tracking-tight text-white sm:text-[40px]">Engine Buying Guides</h1>
          <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-slate-300 sm:text-[15px]">
            Practical information to help you understand engine offers and ask suppliers the right questions.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-content px-3 py-4 sm:py-5 lg:px-0 lg:py-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide) => (
            <Link
              key={guide.href}
              href={guide.href}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-primary-300 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/10 dark:bg-[#0b1226] dark:hover:border-blue-400/60"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <Image
                  src={guide.image}
                  alt={guide.alt}
                  width={960}
                  height={540}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h2 className="text-[17px] font-bold leading-snug text-ink-900 group-hover:text-primary-700 dark:text-white dark:group-hover:text-blue-300">{guide.title}</h2>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">{guide.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-primary-700 dark:text-blue-300">
                  Read more <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-slate-600 dark:text-slate-300">
          For a complete pre-purchase checklist, visit <Link className="font-semibold text-primary-700 underline underline-offset-2 hover:text-primary-900 dark:text-blue-300 dark:hover:text-blue-200" href="/buying-help">Buying help</Link>.
        </p>
      </section>
    </main>
  );
}
