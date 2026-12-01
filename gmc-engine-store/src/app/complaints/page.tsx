import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/complaints.json";

export const metadata: Metadata = {
  title: "Complaints | Platform Help & Supplier Concerns | ENGINED",
  description: "Learn how to complain about ENGINED, report supplier conduct and send useful evidence, while pursuing purchase remedies with the seller.",
  alternates: { canonical: "/complaints" },
  robots: { index: true, follow: true },
};

export default function ComplaintsPage() {
  return (
    <ContentPageShell title="Complaints and supplier concerns" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:complaints@engined.co.uk">complaints@engined.co.uk</a> if you are unhappy with ENGINED's platform or want to report a supplier in our network. Explain the issue and what outcome you are seeking.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">An engine purchase complaint</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Start with the supplier named on your quote or invoice. That business is responsible for its engine sale, order handling and applicable remedies. Send it the facts, supporting evidence and your requested resolution in writing.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">You are also welcome to tell ENGINED about the experience. We use relevant reports to assess supplier conduct and continued membership. Reporting to us does not start, suspend or replace a claim against the seller, or extend any legal deadline.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">A complaint about ENGINED</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Tell us if the concern relates to our website, an introduction, inaccurate information, excessive supplier contact or how we handled an enquiry. We will review matters within our control and explain our response. Privacy complaints can also be sent directly to <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What to include</h2>
      <ul className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">
      <li className="pl-1">Your name and the contact details used for the enquiry.</li>
      <li className="pl-1">Enquiry date and reference, if available.</li>
      <li className="pl-1">The supplier's legal or trading name and relevant listing URL.</li>
      <li className="pl-1">A short timeline of what happened.</li>
      <li className="pl-1">Relevant quotes, invoices, messages or photographs.</li>
      <li className="pl-1">The response received from the supplier and the outcome you want.</li>
      </ul>
      <p className="mb-5 text-base leading-8 text-ink-700">Send copies and keep originals. Remove payment card details, unrelated personal information and information about other customers.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">How we review a report</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We review the information, may request clarification and may ask the supplier for a response. We limit any sharing to what is reasonably necessary and explain data handling in our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>. We aim to acknowledge and respond without unnecessary delay, but complex reports may require further investigation.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Possible platform actions include correcting information, requesting remedial action from a supplier, pausing introductions or removing a supplier. Repeated substantiated complaints or poor service can lead to removal. Serious concerns may justify immediate suspension while reviewed. We assess evidence fairly rather than treating every allegation as an established fact.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What ENGINED cannot decide</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We do not act as an ombudsman, court or binding dispute resolver. We cannot order a supplier refund, approve a warranty claim or determine disputed engine condition. This does not exclude responsibility for ENGINED's own conduct.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If unresolved, consider independent advice or the appropriate external route. You do not have to wait for our network review before pursuing rights against the seller. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-standards">Supplier standards</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
