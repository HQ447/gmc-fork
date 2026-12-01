import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/reconditioned-engines.json";

export const metadata: Metadata = {
  title: "Reconditioned Engines Explained | Parts & Warranty | ENGINED",
  description: "Learn what to ask about reconditioned engines, including replaced parts, machining, testing and supplier warranty terms before you buy.",
  alternates: { canonical: "/reconditioned-engines" },
  robots: { index: true, follow: true },
};

export default function ReconditionedEnginesPage() {
  return (
    <ContentPageShell title="Reconditioned engines: understand the work included" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">A reconditioned engine is a previously used engine that has undergone work intended to restore its condition. The extent of that work varies. Ask for the specification of the actual engine rather than relying on the word reconditioned alone.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED introduces you to independent UK suppliers of used and reconditioned engines. The supplier confirms the work performed, compatibility, price and warranty.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What reconditioning can include</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Depending on the engine and supplier, work may involve dismantling, cleaning, inspection, measurement, machining and replacement of worn or damaged components. The scope should be explained in a written work record or specification.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not assume that every internal part is new, that every component was replaced or that every engine was rebuilt to a single standard. External cleaning and paint alone do not establish what internal work was done.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Ask exactly which parts were used</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers may use genuine vehicle-manufacturer parts, parts from original equipment manufacturers, aftermarket components or serviceable used components. The term OEM is not proof that a component is new or supplied in the vehicle manufacturer's packaging.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask for the brand, condition and source of replacement components and which parts were retained after inspection. If a quote promises new OEM parts, have the supplier identify those parts in writing. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">buying checklist</a> includes the questions to use.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Testing and compatibility</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask what measurements and tests were completed, what evidence is available and whether the results relate to the particular engine offered. We do not test individual engines or certify a supplier's reconditioning work.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Your supplier must also check the precise application. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">Engine compatibility</a>, especially where a family code covers several generations or power outputs.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Supplier warranties</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Reconditioned engine offers may carry supplier warranties of up to around 12 months. This is an indication of offers you may encounter, not a universal entitlement or an ENGINED guarantee. Periods, mileage limits, parts cover and fitting conditions vary.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Request the complete warranty before paying and check who pays for diagnosis, removal, refitting and transport if there is a claim. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Compare the written offer</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A more expensive engine may include more replacement parts, more extensive machining, broader cover or additional components. Equally, a higher price alone does not establish better preparation. Compare like-for-like evidence using <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Some suppliers use the term rebuilt for more extensive work. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Used, reconditioned and rebuilt engines</a> to understand the limits of those labels. To request free quotes for your replacement engine, follow <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions and answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Are all reconditioned engines fitted with new OEM parts?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No universal parts specification applies to every offer. Ask the supplier which components were replaced, their brands, and whether they were new, used or retained after inspection.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If a supplier uses a different label, read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/rebuilt-engines">rebuilt engines explained</a> and ask for the actual work specification.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
