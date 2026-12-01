import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/returns-and-cancellations.json";

export const metadata: Metadata = {
  title: "Engine Returns, Refunds & Cancellations | ENGINED",
  description: "Understand who handles engine returns, cancellations and refunds, and why supplier terms cannot remove applicable consumer rights.",
  alternates: { canonical: "/returns-and-cancellations" },
  robots: { index: true, follow: true },
};

export default function ReturnsAndCancellationsPage() {
  return (
    <ContentPageShell title="Returns, refunds and cancellations" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Your engine purchase contract is with your supplier. Send cancellation requests, fault reports and refund requests to that business. ENGINED takes no engine payment, holds no order funds and cannot cancel a supplier contract or issue the supplier's refund.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Cancelling a quote request</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Requesting quotes through ENGINED does not place an order. If you no longer want introductions, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a>. We can stop further sharing by ENGINED once your request is actioned. Suppliers that already received your enquiry may still contact you; ask them directly to stop and contact us if you need help identifying recipients.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Cancelling an enquiry does not cancel an order you have separately placed with a supplier. For data rights, see our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Changing your mind about an engine</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Consumer distance purchases commonly carry a limited cancellation right. Where it applies, you generally notify the seller within 14 days after receiving the goods and then have a further 14 days to return them. Exceptions and other rules can apply, so check the purchase circumstances and the seller's required pre-contract information.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not assume an engine is exempt merely because it is used, sourced after an enquiry or matched to a vehicle. Genuine bespoke manufacture can raise different issues. Installation, use or handling beyond what is necessary to inspect goods can affect the refund position. Ask about return transport and deductions before purchase.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">An in-person purchase does not generally have the same automatic change-of-mind right. Business purchases also differ. These points do not remove rights where goods are faulty, unsuitable for an agreed purpose or misdescribed.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">A fault, damage or wrong specification</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Tell the supplier what has happened, provide the order details and keep evidence. Consumer remedies depend on the facts and timing and may include rejection, repair, replacement or a price reduction. A supplier's short warranty is not the sole source of your rights.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Avoid further use if it could cause damage. Seek written instructions before sending a heavy engine back or authorising paid dismantling. Where a statutory remedy applies, responsibility for return costs may differ from a change-of-mind return.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Agree the return route</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Confirm the address, reference, packaging, collection arrangements and proposed remedy with your supplier. Keep photographs and transport records. Do not send engines to ENGINED's registered office.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">If the dispute continues</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Put the issue and desired outcome in writing to the seller. Consider independent consumer advice, your payment provider or another appropriate remedy. You may also <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">report supplier conduct to us</a>. We can review network membership but do not arbitrate purchase disputes.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/delivery-and-collection">Delivery and collection</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
