import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/faqs.json";

export const metadata: Metadata = {
  title: "ENGINED FAQs | Quotes, Suppliers, Prices & Buying Help",
  description: "Get clear answers about free engine quotes, supplier contact, used and reconditioned engines, prices, warranties and purchase problems.",
  alternates: { canonical: "/faqs" },
  robots: { index: true, follow: true },
};

export default function FaqsPage() {
  return (
    <ContentPageShell title="Frequently asked questions" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">These answers explain ENGINED's supplier introduction service. For a particular engine, your supplier must confirm the current specification and terms.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> to understand the process and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> for the full pre-purchase checklist. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a> explains enquiry sharing. For concerns, see <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions and answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">What is ENGINED?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED — GENUINE MOTOR CONNECTION connects buyers with independent UK suppliers of used and reconditioned engines. It is a trading name of PRESTIGE AUTO ENGINEERING LTD.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does ENGINED charge buyers for quotes?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. Requesting engine quotes through ENGINED is free for buyers and there is no obligation to buy.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">How many suppliers may contact me?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Up to 10 suitable suppliers may contact you about your enquiry. The number of replies depends on suitability, stock and supplier availability; ten quotes are not guaranteed.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Who sells me the engine?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Your chosen supplier is the seller. You agree the specification, price, payment, delivery, warranty and purchase terms directly with that business.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does ENGINED provide fitting or rebuild services?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. ENGINED does not carry out or book workshop services. Its platform focuses on connecting buyers with suppliers of used and reconditioned engines.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">What does a vetted supplier mean?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers must have a UK Companies House number, physical UK trading premises, a website and a qualifying combined review record of at least 4.0 out of 5 assessed using available Google, Facebook and Trustpilot feedback. These checks do not guarantee an individual engine or sale.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Are listing prices guaranteed?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. They are indicative supplier or inventory prices. The seller confirms the current engine specification, stock and final total.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does an engine code prove compatibility?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. A supplier must check the exact vehicle application and unit offered. Model generation, production date, specification and components can affect fitment.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Will a used engine have a known history?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Not necessarily. History may be partial or unknown. Ask the supplier for evidence of any claimed mileage, donor information or testing.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Are reconditioned and rebuilt engines identical?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers may use these descriptions differently. Ask for the actual inspection, machining, replacement parts and testing record rather than assuming a standard scope.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does every engine include the same warranty?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. Supplier warranty periods and scope vary. Used offers may include up to around three months and reconditioned offers up to around 12 months, but no universal period is promised. Applicable statutory rights remain separate.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Who handles a return or purchase complaint?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Contact the supplier that sold the engine. You can also report conduct to complaints@engined.co.uk so ENGINED can review network membership, but ENGINED does not arbitrate the purchase dispute.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Can I stop further supplier introductions?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Yes. Contact hello@engined.co.uk to ask ENGINED to stop further sharing. Suppliers that already received the enquiry may require a direct request to stop contact or address their own records.</p>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">How can my business join the network?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">Email supplier@engined.co.uk with company registration, physical trading location, website and review profile details. Admission is subject to checking the criteria and completing onboarding.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
