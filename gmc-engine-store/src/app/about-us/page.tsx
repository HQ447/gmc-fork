import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/about-us.json";

export const metadata: Metadata = {
  title: "About ENGINED | Independent UK Engine Supplier Connections",
  description: "Learn who operates ENGINED, how our free engine quote service works, and what buyers agree directly with independent UK suppliers.",
  alternates: { canonical: "/about-us" },
  robots: { index: true, follow: true },
};

export default function AboutUsPage() {
  return (
    <ContentPageShell title="About ENGINED" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED — GENUINE MOTOR CONNECTION connects buyers with independent UK suppliers of Used and Reconditioned replacement engines. Our purpose is to help you find suitable suppliers, understand their offers and make your own buying decision.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">A Connection Service For Engine Buyers</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Browse engine listings, identify a possible match and send an enquiry. We share your requirements with suitable suppliers in our network. Up to 10 suppliers may contact you with their own quotes. You can compare their engine specifications, prices, warranty terms and customer feedback before choosing whether to buy.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">There is no charge to buyers for requesting quotes through ENGINED and no obligation to accept an offer. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> for the complete process.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Who You Buy From</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Your chosen supplier is the seller. You agree the specification, compatibility, price, payment, delivery, collection, warranty and any return directly with that business. ENGINED does not sell, stock, inspect, deliver or warrant engines, take engine payments, or carry out engine work.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Some suppliers operate specialist workshops as well as supplying engines. Workshop ownership does not make their services ENGINED services. Our platform focuses on finding Used and Reconditioned engines; it is not a booking service for diagnostics, fitting, repairs or rebuilding your existing engine.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Our Supplier Standards</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers must have a UK Companies House registration number, a real physical UK trading location, a website and a qualifying combined public review record of at least 4.0 out of 5. We assess available Google, Facebook and Trustpilot feedback. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">supplier standards</a> explain what these checks cover and their limits.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Business checks are useful starting points. They are not an inspection of an individual engine or a guarantee of future performance. Use our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">buying help</a> before committing to a purchase.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Our Operator</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED is a trading name of PRESTIGE AUTO ENGINEERING LTD, company number 17406830, registered in England and Wales.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Registered office: Unit A5 Windsor Road Commercial Estate, Ramsden Heath, Billericay, United Kingdom, CM11 1QE. This is our company correspondence address, not an ENGINED engine collection point.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">For platform questions, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a>. For a concern about a supplier or our platform, follow our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">complaints procedure</a>. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms and conditions</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a> explain the basis on which we operate.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions And Answers</h2>
      <h3 className="mb-3 mt-7 text-xl font-semibold text-ink-900">Does ENGINED Sell Engines?</h3>
      <p className="mb-5 text-base leading-8 text-ink-700">No. ENGINED introduces buyers to independent UK engine suppliers. Any engine purchase is agreed directly with the chosen supplier.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
