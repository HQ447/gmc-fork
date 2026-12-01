import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/warranty.json";

export const metadata: Metadata = {
  title: "Engine Warranty Information | Supplier Cover | ENGINED",
  description: "Check supplier engine warranty periods, exclusions and claim requirements, including parts, labour, fitting conditions and statutory rights.",
  alternates: { canonical: "/warranty" },
  robots: { index: true, follow: true },
};

export default function WarrantyPage() {
  return (
    <ContentPageShell title="Engine warranty information" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Any engine warranty is provided by your chosen supplier under its written terms. ENGINED does not provide, administer or insure an engine warranty, and there is no single warranty applying to all engines on our platform.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Typical offers are not guarantees</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Used engines may be offered with limited warranties of up to around three months. Reconditioned engines may be offered with cover of up to around 12 months. These are examples of supplier offers, not minimum entitlements, maximum legal limits or promises for a particular engine. Shorter, longer or differently structured cover may be offered.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Obtain the exact warranty for the unit you are considering before paying. A longer period does not necessarily mean broader protection.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Read the scope</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask whether the warranty covers the engine assembly only or also supplied ancillaries. Confirm exclusions and whether diagnosis, labour, removal, refitting, transport, fluids and consequential costs are included. Ask about any mileage limit, claim cap and start date.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">A parts-only warranty can leave substantial practical costs outside its voluntary cover. Compare the full offer using <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Understand the conditions</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers may specify installation standards, initial checks, required replacement of certain ancillaries, correct fluids and documented servicing. Ask what evidence is required and whether any registration, inspection or follow-up visit must take place.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not assume a free initial service or two-month check is included. If promised, get the location, timing and scope in writing. Ask how warranty conditions apply if you use an independent installer.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">If you need to make a claim</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Contact the supplier promptly with the invoice, engine identification, symptoms and relevant records. Ask for the claim procedure and written instructions before arranging chargeable investigation, dismantling or return transport. Take sensible steps to avoid further damage.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Keep correspondence and evidence. If agreement cannot be reached, consider independent consumer advice. You can also <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">report the supplier's conduct to ENGINED</a>, but we cannot approve a claim or require a warranty payment.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Your legal rights remain</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A voluntary warranty is additional to applicable statutory rights. The end of a short warranty does not automatically end your rights against the seller for faulty or misdescribed goods. The position depends on the purchase and circumstances; business purchases can have different protections.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations guide</a> explains the distinction between faults and changing your mind. Nothing in ENGINED's wording limits non-excludable rights or excludes our own legal responsibilities.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Before buying, read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> and our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions and answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does a supplier warranty replace my statutory rights?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. A voluntary supplier warranty is additional to applicable statutory rights. Its expiry does not automatically end your rights against the seller for faulty or misdescribed goods.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
