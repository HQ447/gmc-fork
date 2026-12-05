import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/prices-and-availability.json";

export const metadata: Metadata = {
  title: "Engine Prices & Availability | Supplier Quotes | ENGINED",
  description: "Understand indicative listing prices, supplier inventory, VAT, delivery and exchange charges, and why your final engine quote may differ.",
  alternates: { canonical: "/prices-and-availability" },
  robots: { index: true, follow: true },
};

export default function PricesAndAvailabilityPage() {
  return (
    <ContentPageShell title="Engine Prices And Availability Explained" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Prices shown on ENGINED are indicative listing or starting prices drawn from supplier quotes or supplier inventory information. They are not ENGINED sale prices or guaranteed offers. Your chosen supplier confirms the current specification, availability and total price before you buy.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Why The Final Quote May Change</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">The price can depend on the exact vehicle application, model generation, production year, engine variant, condition, included components and current stock. Testing records, reconditioning work, warranty cover and delivery arrangements may also differ between offers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">The same broad engine family can be sold for different applications at different prices. An illustration of £1,950 for one application and £2,400 for another would demonstrate that variation; it would not establish a current quote or compatibility between those vehicles. Obtain a quote for your exact vehicle rather than relying on a price attached to a family code.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Ask For The Full Amount Payable</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Request a written breakdown covering:</p>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">The engine and all included components.</li>
      <li className="pl-1">VAT where applicable, with a clear consumer total inclusive of applicable taxes.</li>
      <li className="pl-1">Delivery, packaging and any location-related charges.</li>
      <li className="pl-1">Exchange surcharge or deposit and the conditions for its return.</li>
      <li className="pl-1">Any separate items or arrangements you specifically request from the supplier.</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">A quote should make clear which amounts are refundable, which are optional and how long the offer remains valid. Do not assume fitting, fluids, ancillary parts or a follow-up service are included.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Stock And Quote Validity</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">An engine appearing on ENGINED is not reserved for you. Stock information can change after a supplier updates an inventory record. A supplier may need to offer a different unit or decline an enquiry if a suitable engine is unavailable.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Confirm stock and the agreed specification before paying. If the supplier changes the offer, ask for a revised written quote and decide whether you accept it. ENGINED cannot promise a particular price, availability, number of quotes or saving.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">How To Compare Prices Fairly</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Compare the same condition, engine specification, components and warranty scope. A low headline price may exclude delivery or require an exchange engine. A higher quote may include items you would otherwise purchase separately.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Report Inaccurate Information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">If a listing appears outdated or misleading, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a> with its URL and the relevant details. We can review platform information; your supplier remains responsible for the quotation and contract it offers. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal-disclaimer">Legal disclaimer</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions And Answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Is The Price On A Listing Guaranteed?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. Listing prices are indicative supplier or inventory information. Your supplier confirms the current engine specification, availability and final total before you buy.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
