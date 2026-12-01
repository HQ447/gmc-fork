import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/how-it-works.json";

export const metadata: Metadata = {
  title: "How ENGINED Works | Free Quotes from UK Engine Suppliers",
  description: "See how to request free engine quotes, hear from up to 10 suitable suppliers and agree your purchase directly with the business you choose.",
  alternates: { canonical: "/how-it-works" },
  robots: { index: true, follow: true },
};

export default function HowItWorksPage() {
  return (
    <ContentPageShell title="How ENGINED works" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Find an engine, request free quotes and choose a supplier on the strength of its offer. ENGINED introduces you to independent UK suppliers of used and reconditioned engines. You stay in control of the purchase.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">1. Start with your vehicle or engine</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Browse a listing or provide your registration and vehicle details. Include the model, year, fuel type, engine code if known and the condition you are considering. Your postcode helps identify suppliers that can serve your area.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">A registration lookup or matching engine code is a starting point. It does not establish that an engine will fit. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">Engine compatibility</a> and have the supplier confirm the exact application.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">2. Send your engine enquiry</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Provide accurate contact details and tell us what engine you need. Before submitting, read the sharing notice and our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>. Your enquiry can be shared with suitable suppliers, and up to 10 suppliers may contact you by the contact methods you provide.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">An enquiry is not an order, a reservation or a payment instruction. ENGINED charges buyers nothing for requesting quotes.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">3. Receive supplier offers</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers decide whether they can quote. The number of responses and response times depend on suitability, availability and supplier capacity. Ten is the maximum number of suppliers that may contact you about an enquiry, not a promise of ten quotes.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">The supplier will confirm the particular engine, its condition, availability and price. Listing prices are indicative supplier or inventory information and can differ from the final quotation. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">Prices and availability</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">4. Compare what is included</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask for a written quote showing VAT where applicable, engine components, delivery, any exchange surcharge, warranty terms and exclusions. Ask what was replaced if the engine is described as reconditioned, and whether replacement parts were new, used, genuine manufacturer parts or other parts.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a> and the checklist on <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>. You do not have to choose the cheapest offer or accept any offer.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">5. Agree directly with your supplier</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Choose the supplier you want to buy from. Confirm compatibility, the total payable, delivery or collection, payment details and the supplier's terms before paying. Any additional arrangement you make with that business is separate from ENGINED.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">6. Keep your purchase records</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Keep the quote, invoice, engine identification, delivery evidence and warranty document. Contact the supplier for order updates or purchase problems. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/delivery-and-collection">Delivery and collection</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">You can also <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">report a concern to ENGINED</a>. We review platform issues and supplier conduct, but do not decide the outcome of purchase disputes.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions and answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">How many suppliers may contact me?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Up to 10 suitable suppliers may contact you about your enquiry. The actual number of responses depends on engine suitability, stock and supplier availability.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does requesting quotes commit me to buying?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. Requesting quotes through ENGINED is free for buyers and creates no obligation to purchase.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
