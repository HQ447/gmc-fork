import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/legal-disclaimer.json";

export const metadata: Metadata = {
  title: "Legal Disclaimer | Listings & Independence | ENGINED",
  description: "Understand ENGINED’s role, the limits of listings and supplier checks, illustrative images and independent engine buying information.",
  alternates: { canonical: "/legal-disclaimer" },
  robots: { index: true, follow: true },
};

export default function LegalDisclaimerPage() {
  return (
    <ContentPageShell title="Legal disclaimer and independence" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED — GENUINE MOTOR CONNECTION is an independent supplier introduction platform operated by PRESTIGE AUTO ENGINEERING LTD. We connect buyers with UK suppliers of used and reconditioned engines. We are not the engine seller or a workshop service provider.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">General buying information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Our guides help you understand engine offers and ask useful questions. They do not diagnose your vehicle or establish what an individual engine needs. Seek advice from an appropriately qualified person about technical decisions concerning your vehicle.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">References to an engine family, vehicle model or common application are general information. They do not guarantee that a particular unit is suitable. Obtain written <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">compatibility confirmation</a> from the supplier before buying.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Listings and supplier information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Engine descriptions, prices and stock information may originate from suppliers or their inventory records. We aim to keep information useful, but details can change and must be confirmed by the seller. We do not set the supplier's sale price or guarantee availability, savings or a quotation outcome.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Condition labels such as used, reconditioned and rebuilt do not replace an individual specification. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">Prices and availability</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Images and branding</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Some listing or workshop images may be illustrative, including generated imagery, rather than photographs of the actual item for sale. Do not infer that every pictured accessory is included or that a pictured workshop belongs to the seller. Ask for current photographs and a contents list for the actual offer.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Manufacturer names, model names, engine codes and relevant marks identify applications or provide context. Their use does not imply that ENGINED is owned, approved or authorised by a vehicle manufacturer. Rights in third-party marks remain with their owners.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Supplier checks and reviews</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">supplier standards</a> cover company registration, premises, website and qualifying public review information. They are not an engine inspection, technical certification, guarantee of solvency or guarantee of future service.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Google, Facebook and Trustpilot ratings are third-party information that can change. We do not present their combined assessment as an independently audited ENGINED customer rating.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Purchase responsibility</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">You agree the purchase with your chosen supplier. They confirm the engine and handle payment, delivery, warranty and purchase remedies under their terms and applicable law. ENGINED does not adjudicate disputes, but accepts <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">conduct reports</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">These explanations do not exclude ENGINED's responsibility for its own conduct or limit any rights or liability that cannot lawfully be excluded. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms and conditions</a> set out the full website terms.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Corrections</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Send a listing URL and details of a suspected error to <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a>. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/editorial-policy">Editorial policy</a> explains how we approach content. Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> before committing to a purchase.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
