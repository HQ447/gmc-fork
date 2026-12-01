import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/engine-types.json";

export const metadata: Metadata = {
  title: "Used vs Reconditioned vs Rebuilt Engines | ENGINED",
  description: "Compare engine condition descriptions, parts records, warranty expectations and prices so you know what to ask a supplier before buying.",
  alternates: { canonical: "/engine-types" },
  robots: { index: true, follow: true },
};

export default function EngineTypesPage() {
  return (
    <ContentPageShell title="Used, reconditioned and rebuilt engines explained" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Engine condition labels help you start a comparison. The written preparation record and sale terms tell you what you are actually buying. ENGINED focuses on used and reconditioned replacement engine enquiries.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Compare the descriptions</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Description</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">What it generally describes</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">What you should establish</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Used</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">An engine removed from a previously used vehicle</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Known history, mileage evidence, testing and included parts</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Reconditioned</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">A used engine that has undergone restorative work</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Dismantling, inspection, machining, replaced parts and test record</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Rebuilt</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Commonly an engine dismantled and reconstructed with inspected, repaired or replaced components</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Full scope, tolerances, parts condition, testing and warranty</td>
      </tr>
      </tbody></table></div>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers may use reconditioned and rebuilt differently or interchangeably. Neither label, without a specification, proves that all parts are new, that OEM components were used throughout or that a particular engineering standard was met.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Used: history matters</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/used-engines">used engine</a> may be removed from an accident-damaged or end-of-life vehicle. Its service history can be incomplete or unknown. Ask the supplier to identify documented information and uncertainty. A short supplier warranty may be offered, commonly up to around three months in the offers described to us, but terms vary.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Reconditioned: ask for the work record</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/reconditioned-engines">reconditioned engine</a> should be assessed by the work described for that unit. Ask what was inspected, what was machined, which parts were replaced and how it was tested. Supplier warranties may extend to around 12 months, but there is no ENGINED minimum or blanket guarantee.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Rebuilt: assess the specification, not just the label</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A supplier may separately offer an engine described as fully rebuilt following extensive dismantling and reconstruction. Ask which components were renewed, what was retained and the evidence for any claimed standard. Confirm that the engine is suitable for your exact vehicle; it is not ready for every car sharing a broad code.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">A more extensively rebuilt option can be considerably more expensive. ENGINED's operator has observed supplier examples around 20–35% above a comparable reconditioned offer. This is an illustrative network observation, not a verified UK market average, fixed premium or pricing promise. Labels and scope vary, and your supplier must quote the actual engine.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED does not offer an own-engine rebuilding service or book workshop work. This comparison helps you understand terminology a supplier may use during your purchase discussion.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Choose using evidence</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask for <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">compatibility confirmation</a>, an itemised quote, parts information, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">warranty terms</a> and the <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">total payable</a>. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">buying help</a> turns those checks into a practical question list.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/rebuilt-engines">rebuilt engines explained</a> for work-record checks, or our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/car-engines">car engine buying guide</a> for the wider replacement decision.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
