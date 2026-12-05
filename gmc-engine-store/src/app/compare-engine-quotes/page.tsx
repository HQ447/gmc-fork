import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/compare-engine-quotes.json";

export const metadata: Metadata = {
  title: "Compare Engine Quotes | Total Cost & Supplier Terms | ENGINED",
  description: "Compare engine quotes fairly by checking specification, parts, warranty, VAT, delivery and exchange conditions alongside the headline price.",
  alternates: { canonical: "/compare-engine-quotes" },
  robots: { index: true, follow: true },
};

export default function CompareEngineQuotesPage() {
  return (
    <ContentPageShell title="How To Compare Engine Quotes" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">The most useful comparison is between complete written offers. Ask every supplier to quote for the same vehicle and tell you exactly what is included. ENGINED does not set supplier prices or choose a seller for you.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Put Offers Side By Side</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Compare</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Ask each supplier to confirm</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Seller</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Legal business name, company number and physical trading address</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Engine</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Exact code, application, condition and current availability</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">History</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Donor details and mileage evidence, or what remains unknown</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Preparation</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Inspection, testing, machining and replacement parts</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Contents</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Bare engine or assembly; included and excluded ancillaries</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Total cost</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Consumer total with applicable VAT, delivery and mandatory charges</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Exchange</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Surcharge, old-unit requirements, return deadline and refund conditions</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Warranty</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Period, mileage, parts, labour, transport and claim process</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Delivery</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Timescale, unloading requirements and destination</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Aftercare</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Any included inspection or service and the conditions attached</td>
      </tr>
      </tbody></table></div>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Compare Like With Like</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A Used engine with uncertain history and parts-only cover is not the same offer as a Reconditioned unit with documented work and broader cover. Even two Reconditioned engines may have different preparation records. Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask whether replacement components were new or Used and whether OEM claims refer to specific named parts. If a supplier promises a free follow-up service, get its timing, location and scope in writing. Do not assume another supplier includes the same benefit.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Check The Supplier As Well As The Engine</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Read recent reviews and their substance, including how the business responds to problems. Confirm that the quote, invoice and payment details identify the same seller or that any different payment recipient has a clear, verified explanation.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">supplier standards</a> explain the admission checks. Those checks do not replace your assessment of the offer or guarantee performance.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Pause When Information Is Missing</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask for clarification before paying if compatibility is uncertain, the engine condition is unclear, warranty terms arrive only after purchase or payment instructions change unexpectedly. A professional-looking listing is not proof of the individual engine's condition.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not treat pressure to pay quickly as a substitute for written details. You are free to decline every quote.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Keep The Agreement</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Save the final quote, sale terms, engine details and invoice. Confirm which version of an offer you accepted and any expiry date. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">Prices and availability</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> explains how a free ENGINED enquiry can lead to contact from up to 10 suitable suppliers. The final buying decision and purchase contract are between you and your chosen supplier.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
