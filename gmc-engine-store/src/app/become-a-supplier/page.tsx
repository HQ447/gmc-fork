import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/become-a-supplier.json";

export const metadata: Metadata = {
  title: "Become An Engine Supplier | Join ENGINED’s UK Network",
  description: "Apply to join ENGINED’s UK engine supplier network. See the company, premises, website and review requirements and what to email us.",
  alternates: { canonical: "/become-a-supplier" },
  robots: { index: true, follow: true },
};

export default function BecomeASupplierPage() {
  return (
    <ContentPageShell title="Become An ENGINED Supplier" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Supply Used or Reconditioned engines to UK buyers? Email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:supplier@engined.co.uk">supplier@engined.co.uk</a> to express interest in joining ENGINED's independent supplier network. Our team will review your information and get back to you about the next steps.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Who Can Apply</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Your business must have:</p>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">A UK Companies House company registration number.</li>
      <li className="pl-1">A physical UK trading location where the business operates.</li>
      <li className="pl-1">A working business website.</li>
      <li className="pl-1">A qualifying combined public review record of at least 4.0 out of 5, assessed using available Google, Facebook and Trustpilot feedback.</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">A physical location is essential. A virtual office or correspondence address alone is insufficient. These are company-based admission criteria; a sole trader without a Companies House company number does not qualify.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">Supplier standards</a> for how we assess eligibility and the limits of our checks.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What To Send</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Include your legal company name, trading name, company number, registered office, trading premises, website URL and relevant public review profile links. Tell us the engine makes and families you supply, whether you offer Used and/or Reconditioned stock, and the areas you can deliver to.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Provide the name, business email and telephone number of the person authorised to discuss membership. Outline your engine condition descriptions, typical testing information and how buyers can obtain your written warranty, delivery and returns terms. Do not send customer records or identity documents with an initial application.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">How An Application Progresses</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We check the business information and may request evidence or clarification. We assess the relevant review record and your ability to provide accurate engine offers. Applying does not create membership or guarantee acceptance.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If suitable, we will explain onboarding and any separate commercial arrangements before you decide whether to proceed. No supplier fee or package is promised by this page. Buyer quote requests remain free.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Your Relationship With Buyers</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED introduces potential buyers. You issue your own quotes, confirm stock and compatibility, contract with the buyer and take responsibility for your sale, payment, delivery, warranty and applicable remedies.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">An enquiry may reach multiple suitable suppliers. Up to 10 suppliers may contact the buyer. We do not promise exclusive leads, a particular enquiry volume or sales results.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Membership Requires Continuing Standards</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">You must keep business information accurate, use enquiry data only for legitimate enquiry handling and maintain the admission standards. Repeated poor service, substantiated complaints or serious misconduct can lead to suspension or removal.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-terms">Supplier terms</a> and our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>. For further information, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:supplier@engined.co.uk">supplier@engined.co.uk</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
