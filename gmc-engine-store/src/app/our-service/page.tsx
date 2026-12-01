import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/our-service.json";

export const metadata: Metadata = {
  title: "Our Service | Free Engine Supplier Connections | ENGINED",
  description: "Understand ENGINED’s role: free introductions to used and reconditioned engine suppliers, with purchases and terms agreed directly.",
  alternates: { canonical: "/our-service" },
  robots: { index: true, follow: true },
};

export default function OurServicePage() {
  return (
    <ContentPageShell title="Our engine supplier connection service" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED helps buyers find independent UK suppliers of used and reconditioned replacement engines. Our service is the introduction: you send an enquiry, suitable suppliers respond and you decide whether to buy.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What our service includes</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">You can browse engine information, submit your vehicle requirements and receive direct quotes from network suppliers. Up to 10 suitable suppliers may contact you. There is no buyer fee for requesting quotes and no requirement to accept a quotation.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We provide <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">buying guidance</a> to help you compare offers and explain our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">supplier checks</a>. We also accept reports about inaccurate listings or supplier conduct.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">The engines covered</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Our catalogue focuses on <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/used-engines">used engines</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/reconditioned-engines">reconditioned engines</a>. Condition descriptions, preparation standards and included components vary between suppliers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">A supplier may separately offer an engine it describes as rebuilt. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">engine types guide</a> explains why that description needs a written specification. It is not an ENGINED workshop service or a separate promise about every engine in our listings.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Who is responsible for the purchase?</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Stage</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Responsible party</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Website and enquiry handling</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">ENGINED</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Supplier onboarding checks and network membership</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">ENGINED</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Engine identification, stock and final fitment confirmation</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Your supplier</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Written quotation and full sale terms</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Your supplier</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Payment, invoice, delivery or collection</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">You and your supplier</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Engine condition, warranty and purchase remedies</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Your supplier under your agreement and applicable law</td>
      </tr>
      </tbody></table></div>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED does not sell or own the listed engines, handle engine payments, provide escrow, inspect individual units or provide an engine warranty. We do not book or carry out fitting, diagnostics, servicing or engine repairs. If you discuss those matters with a supplier, any agreement is directly with them.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Information to confirm before paying</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Listing information can help you narrow the search but cannot replace a current supplier quote. Ask for the exact specification, total price, condition evidence, warranty and delivery terms. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">pricing guide</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">quote comparison guide</a> show what to check.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Our responsibility to you</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We remain responsible for operating our platform and handling your data in accordance with our obligations. The fact that a supplier is the seller does not remove your rights regarding ENGINED's own acts or omissions. Read our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints procedure</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Ready to understand the enquiry process? Start with <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
