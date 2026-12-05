import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/used-engines.json";

export const metadata: Metadata = {
  title: "Used Engines Explained | History, Checks & Quotes | ENGINED",
  description: "Understand Used engine history, donor vehicles, testing and short supplier warranties, with practical checks before requesting a quote.",
  alternates: { canonical: "/used-engines" },
  robots: { index: true, follow: true },
};

export default function UsedEnginesPage() {
  return (
    <ContentPageShell title="Used Engines: What To Know Before Buying" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">A Used engine is an engine previously fitted to another vehicle and offered for reuse. It may provide a lower initial purchase price than a Reconditioned alternative, but its condition, history and included components need careful checking.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED connects you with independent suppliers. We do not own, inspect or sell the engines shown. Your supplier confirms the particular unit and your purchase terms.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Where Used Engines Come From</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Used engines are commonly removed from vehicles being dismantled, including accident-damaged vehicles, insurance write-offs and vehicles retired for reasons unrelated to the engine. A donor vehicle being dismantled does not by itself show that its engine is faulty or that it is in good condition.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers may have limited or no documented service history. Mileage, previous maintenance, storage conditions and the reason for dismantling may be uncertain. Ask the seller to distinguish documented facts from estimates. Do not treat a mileage claim as verified without supporting evidence.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Used Does Not Mean Reconditioned</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A Used engine may be checked, cleaned or tested before sale without being stripped and Reconditioned. A visual inspection or a running video cannot establish every aspect of its internal condition. Ask which tests relate to the actual unit and what they show.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/reconditioned-engines">Reconditioned engines</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> if you are comparing alternatives.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Warranty Expectations</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Used engine offers in our network may include limited supplier warranties of up to around three months. Cover varies: some offers may be shorter, longer or have different conditions. ENGINED does not promise a minimum period or provide the warranty.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask whether cover includes labour, removal and refitting, transport or only the supplied engine. A voluntary warranty does not replace applicable statutory rights. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Check The Specification And Total Cost</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">The same engine family can have different applications, components and emissions specifications. Obtain written <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">compatibility confirmation</a>. Confirm which ancillaries are included and whether your existing components must be transferred.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Delivery, VAT where applicable and any exchange surcharge can change the total. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">pricing explanation</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">buying checklist</a> help you compare complete offers.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Request Quotes Without Obligation</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Submit your requirements through ENGINED and up to 10 suitable suppliers may contact you. Choose on the basis of the written specification, evidence, price and terms. Your engine purchase is directly with the supplier; requesting quotes is free. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions And Answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does A Used Engine Always Come With Service History?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. A Used engine may have partial or unknown history. Ask the supplier what is documented and request evidence for mileage and testing claims.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">For the wider decision, compare the options in our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/car-engines">car engine guide</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
