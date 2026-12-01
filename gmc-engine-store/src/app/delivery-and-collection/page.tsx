import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/delivery-and-collection.json";

export const metadata: Metadata = {
  title: "Engine Delivery & Collection | Buyer Checklist | ENGINED",
  description: "Confirm supplier delivery charges, timescales, unloading, collection addresses and exchange returns before arranging your engine purchase.",
  alternates: { canonical: "/delivery-and-collection" },
  robots: { index: true, follow: true },
};

export default function DeliveryAndCollectionPage() {
  return (
    <ContentPageShell title="Engine delivery and collection" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Arrange delivery or collection directly with the supplier selling your engine. ENGINED does not store, dispatch, transport or accept engines and does not set delivery prices or dates.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Before paying</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask the supplier to confirm the delivery charge, destination, estimated dispatch and arrival dates, carrier arrangements and any restrictions for your postcode. Confirm whether a residential address can be served and whether someone must be present.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Engines are heavy goods. Establish whether the delivery includes unloading, whether a forklift or other equipment is needed and where the carrier will leave the pallet. Do not assume delivery includes moving the engine into a garage or onto workshop equipment.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Include the complete delivery cost in your <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">quote comparison</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">If you collect</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Agree an appointment, the actual collection address, identification or paperwork required and safe loading arrangements. Check that your transport and handling equipment are suitable. Confirm the engine identification and contents before leaving.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">The supplier's registered office may differ from its workshop or collection site. ENGINED's company address is not a collection point for supplier stock.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Check the delivery</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Where practical, inspect packaging and visible contents on arrival. Photograph damage, labels, the engine identification and any discrepancy. Record observations with the carrier and contact the supplier promptly.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Inspect against the written specification before installation. If the engine appears wrong or damaged, obtain the supplier's instructions before fitting or altering it. A delivery signature does not by itself remove statutory rights, and this practical advice does not impose a special legal deadline for claims.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Delays and failed deliveries</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask your supplier for updates and any revised arrangements. If a delivery cannot proceed, establish the reason and proposed remedy. Any redelivery charge must be considered against the agreed terms and applicable law. ENGINED cannot amend a supplier's delivery booking or guarantee an arrival time.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Returning an exchange engine</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">If the purchase requires your old engine in exchange, confirm the acceptance criteria, required components, return deadline, packaging and collection charges. Ask how and when any surcharge is refunded and what happens if the old unit is rejected.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not ship engines to ENGINED. Returns, warranty inspections and exchange units must go to the address agreed with your supplier.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>. If you want to report supplier conduct, see <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
