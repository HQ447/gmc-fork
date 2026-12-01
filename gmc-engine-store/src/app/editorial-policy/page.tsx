import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/editorial-policy.json";

export const metadata: Metadata = {
  title: "Editorial Policy | Engine Information & Corrections | ENGINED",
  description: "Learn how ENGINED handles engine guidance, supplier listing information, indicative prices, compatibility claims, images and corrections.",
  alternates: { canonical: "/editorial-policy" },
  robots: { index: true, follow: true },
};

export default function EditorialPolicyPage() {
  return (
    <ContentPageShell title="Editorial and listing information policy" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED publishes engine buying guidance and listing information to help buyers speak to independent suppliers. Our content should make clear who sells the engine and which details still need supplier confirmation.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">The purpose of our information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Guides explain condition terminology, quote comparison, compatibility checks and purchase questions. They are general information, not a diagnosis, inspection report or individual purchase recommendation.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Our platform focuses on used and reconditioned engines. References to rebuilt engines explain supplier terminology; they do not advertise an ENGINED rebuilding service. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/our-service">Our service</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Listing information and prices</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Descriptions, application data, condition information and prices may be supplied by engine businesses or their inventory records. We aim to distinguish supplier claims from facts established by ENGINED.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Indicative prices must not be described as guaranteed ENGINED sale prices. Engine history, mileage and testing should not be presented as verified unless there is an appropriate basis. We do not inspect each engine. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">Prices and availability</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Compatibility information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Model and engine-family associations help visitors narrow a search. They cannot confirm the exact fitment of an individual unit. Where a potential error is identified, we review the relevant information and seek clarification where necessary.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">The supplier must confirm the application for the actual sale. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">Engine compatibility</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Images, reviews and commercial claims</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Illustrative images should not be presented as evidence of stock, workshop ownership or the condition of a particular engine. Manufacturer branding identifies relevant applications and does not establish affiliation.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Supplier review information comes from available public profiles. It should be attributed and not converted into unsupported ENGINED customer ratings. We avoid unsupported claims such as being the largest network or guaranteeing the lowest price.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Corrections and updates</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a> with the page address, the suspected error and any supporting source or document. We review relevant reports and correct or clarify information where appropriate. A page's revision date does not imply that every supplier's stock or price was independently rechecked on that date.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If the concern is about a supplier's conduct, use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>. If it concerns personal information, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal-disclaimer">Legal disclaimer</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">Supplier standards</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> explain the practical limits of the information and how to check an offer before buying.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
