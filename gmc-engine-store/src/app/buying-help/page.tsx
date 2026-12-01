import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/buying-help.json";

export const metadata: Metadata = {
  title: "Engine Buying Help | Questions to Ask Suppliers | ENGINED",
  description: "Use our engine buying checklist to confirm condition, compatibility, replaced parts, warranty, delivery and the total price before paying.",
  alternates: { canonical: "/buying-help" },
  robots: { index: true, follow: true },
};

export default function BuyingHelpPage() {
  return (
    <ContentPageShell title="Buying help: choose your replacement engine" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">A useful engine quote explains what you are buying and what happens if there is a problem. Ask each supplier the same questions, get the answers in writing and compare the whole offer.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED introduces buyers to suppliers. The supplier is the seller and confirms every detail of the purchase. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> page explains the free enquiry process.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Confirm the supplier and the exact engine</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">What is the seller's legal company name, Companies House number and trading address?</li>
      <li className="pl-1">Is this exact engine currently available, and can you provide its identification and current photographs?</li>
      <li className="pl-1">Have you checked my registration, VIN where needed, engine code, generation, output and transmission application?</li>
      <li className="pl-1">Will you confirm compatibility in writing, including any necessary transfers or modifications?</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">A shared engine family name alone does not prove fitment. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">Engine compatibility</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Understand its condition and history</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">Is the engine used, reconditioned or described as rebuilt? What does that description mean for this unit?</li>
      <li className="pl-1">For a used engine, what is known about the donor vehicle, mileage, service history and reason for dismantling? Which details are documented and which are unknown?</li>
      <li className="pl-1">What testing has been done, when was it done and what evidence is available?</li>
      <li className="pl-1">If reconditioned, which parts were inspected, measured, machined, repaired or replaced?</li>
      <li className="pl-1">Were replacement parts new or used? Were they genuine vehicle-manufacturer parts, original equipment manufacturer parts or aftermarket parts? Can you identify the brands and provide a work record?</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> to understand the terminology. A freshly painted engine is not evidence of internal reconditioning.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Check what the price buys</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">Is this a bare engine, short block, long block or a unit with ancillaries? Can you list every included component?</li>
      <li className="pl-1">Are the turbo, injectors, fuel pump, sensors, wiring, manifolds and other pictured items included, excluded or transferred from my engine?</li>
      <li className="pl-1">Does the quote include VAT where applicable, delivery, packaging and unloading requirements?</li>
      <li className="pl-1">Is there an exchange surcharge or deposit? What must my old engine contain, what condition must it be in and when is the deposit returned?</li>
      <li className="pl-1">If you separately offer fitting or other work, what does that separate quote include and who performs it?</li>
      </ul>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Read the warranty before agreeing</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">What is the warranty period and mileage limit, and when does cover begin?</li>
      <li className="pl-1">Does it cover parts only, or also labour, removal, refitting, transport and diagnostic costs?</li>
      <li className="pl-1">What fitting, fluid, service, registration or evidence requirements apply?</li>
      <li className="pl-1">Who authorises a claim and where must the engine be inspected or returned?</li>
      <li className="pl-1">Is any follow-up inspection or service included without extra charge? If so, when, where and what does it cover?</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not assume a free service after two months, free fitting or a particular warranty is included. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">For background before comparing offers, read our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/car-engines">car engine guide</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/rebuilt-engines">rebuilt engine explanation</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Agree delivery, payment and remedies</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Confirm the delivery date, delivery address, unloading arrangements, payment recipient, cancellation terms and how damage or a wrong engine will be handled. Verify changed bank details using a trusted contact route before transferring money.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Keep the written quote, supplier terms, invoice and all messages. Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/delivery-and-collection">Delivery and collection</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a> before paying.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If a problem arises, contact the supplier promptly. You may also report conduct to us through <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/">Start your engine enquiry</a>. Requesting quotes through ENGINED is free for buyers.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
