import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/legal.json";

export const metadata: Metadata = {
  title: "Legal, Trust & Buying Help | ENGINED",
  description: "Find ENGINED’s policies, buying guides, supplier standards and contact routes, with clear information about our free introduction service.",
  alternates: { canonical: "/legal" },
  robots: { index: true, follow: true },
};

export default function LegalPage() {
  return (
    <ContentPageShell title="Legal, trust and help information" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED — GENUINE MOTOR CONNECTION introduces buyers to independent UK suppliers of used and reconditioned engines. Requesting quotes is free. Purchases and their terms are agreed directly with your chosen supplier.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Understand ENGINED</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/about-us">About ENGINED</a>: our purpose, operator and role.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/our-service">Our service</a>: what the introduction covers and who handles the purchase.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>: from enquiry to supplier choice.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/faqs">Frequently asked questions</a>: quick answers about the platform.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/contact">Contact</a>: general, complaints, privacy and supplier email routes.</li>
      </ul>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Make an informed purchase</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>: questions to ask before paying.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/used-engines">Used engines</a>: history, donor information and testing questions.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/reconditioned-engines">Reconditioned engines</a>: work records and replacement parts.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-types">Engine types</a>: used, reconditioned and rebuilt terminology.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/car-engines">Car engines guide</a>: how engines work and how to choose a replacement.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/rebuilt-engines">Rebuilt engines explained</a>: how to assess a supplier's description and work record.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/engine-compatibility">Engine compatibility</a>: exact application checks.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/prices-and-availability">Prices and availability</a>: indicative prices and supplier confirmation.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a>: compare complete written offers.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>: supplier cover and questions to ask.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/delivery-and-collection">Delivery and collection</a>: heavy goods arrangements and exchange units.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>: purchase requests and applicable rights.</li>
      </ul>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Supplier standards and concerns</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">Supplier standards</a>: admission requirements and their limits.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/become-a-supplier">Become a supplier</a>: how a business can apply.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-terms">Supplier participation terms</a>: responsibilities for network members.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>: ENGINED complaints and supplier conduct reports.</li>
      </ul>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Website policies</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms and conditions</a>: use of the platform and separate supplier contracts.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>: enquiry information, sharing and your rights.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/cookie-policy">Cookie policy</a>: website technologies and privacy choices.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal-disclaimer">Legal disclaimer</a>: information limits, images and independence.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/accessibility">Accessibility</a>: help using our website and reporting barriers.</li>
      <li className="pl-1"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/editorial-policy">Editorial policy</a>: listing information and corrections.</li>
      </ul>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Company information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED is a trading name of PRESTIGE AUTO ENGINEERING LTD, company number 17406830, registered in England and Wales.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Registered office: Unit A5 Windsor Road Commercial Estate, Ramsden Heath, Billericay, United Kingdom, CM11 1QE. This address is not an engine return or collection point.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">For general help, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a>.</p>
    </ContentPageShell>
  );
}
