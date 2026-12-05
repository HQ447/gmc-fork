import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/engine-compatibility.json";

export const metadata: Metadata = {
  title: "Engine Compatibility Checks | Registration, VIN & Codes | ENGINED",
  description: "Learn why an engine code alone cannot confirm fitment and what vehicle details your supplier should check before you buy a replacement.",
  alternates: { canonical: "/engine-compatibility" },
  robots: { index: true, follow: true },
};

export default function EngineCompatibilityPage() {
  return (
    <ContentPageShell title="Confirm Engine Compatibility Before Buying" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">An engine family code is a useful search tool, but it is not a fitment guarantee. Before buying, ask the supplier to confirm in writing that the particular engine offered is suitable for your vehicle.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Why Apparently Matching Engines Can Differ</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Applications within one family can vary by model, generation, production date, power output, fuel and emissions specification, transmission and installation layout. Mountings, sump, ancillaries, wiring, sensors and control systems can also differ.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">A listing that names your model is a starting point. It does not show that every engine bearing the same broad code is interchangeable. A newer or higher-output version is not automatically an upgrade that can be installed without other changes.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Give The Supplier Enough Information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Provide your registration, exact model and approximate production year. The supplier may also need the VIN, full engine code and suffix, transmission details, output and photographs of relevant identifiers. Share only the information reasonably needed with the business concerned.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Registration lookup information may be incomplete, reflect a broad vehicle specification or miss a previous engine replacement. Tell the supplier if the vehicle has been modified or its engine has already been changed.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Ask For Written Confirmation</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask the supplier to identify:</p>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">The exact unit or specification being quoted.</li>
      <li className="pl-1">The vehicle details Used to establish compatibility.</li>
      <li className="pl-1">Components supplied and components that must be transferred from your existing engine.</li>
      <li className="pl-1">Any required coding, adaptation or ancillary changes.</li>
      <li className="pl-1">Who is responsible if the delivered unit does not match the agreed specification.</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">If you have a separate installer, have them review the offer before you pay. This is a purchase check, not a fitting service arranged by ENGINED.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Check Before Installation</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">On delivery, compare the engine identification and contents with the invoice and compatibility confirmation. If they do not match, contact the supplier before fitting, modifying or dismantling the unit. Keep photographs and the written record.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/delivery-and-collection">Delivery and collection</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a> for practical next steps.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What ENGINED Confirms</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We provide listings and an enquiry route. ENGINED does not inspect engines, diagnose vehicles or guarantee fitment. Your supplier confirms suitability for the unit they sell. Report an inaccurate application in our listings to <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a> alongside this guide. <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> explains how to obtain free supplier quotes.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
