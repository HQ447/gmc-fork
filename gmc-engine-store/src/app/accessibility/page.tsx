import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/accessibility.json";

export const metadata: Metadata = {
  title: "Accessibility | Help Using ENGINED’s Website",
  description: "Find help if you cannot use an ENGINED page or enquiry form, request information in another format and report an accessibility barrier.",
  alternates: { canonical: "/accessibility" },
  robots: { index: true, follow: true },
};

export default function AccessibilityPage() {
  return (
    <ContentPageShell title="Accessibility And Help Using ENGINED" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">We want people to be able to read ENGINED's information and request engine quotes using the devices and assistive tools they rely on. If part of the website creates a barrier, tell us so we can help and review the problem.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Ask For Help</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a> with the page address, what you were trying to do and the difficulty you encountered. If comfortable, include your browser, device and any assistive technology involved. You do not need to disclose a disability or medical information to request assistance.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Tell us whether a plain-text explanation, clearer instructions or help submitting an enquiry would be useful. We will consider practical ways to provide the information or access you need.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Enquiry Assistance</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">If you cannot use a form, contact us with the minimum vehicle and contact details needed to explain the issue. We can explain the next steps and confirm what information would be shared before arranging an introduction. Up to 10 suitable suppliers may contact you following a completed enquiry.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Do not send payment card details or unnecessary identity information. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Our Approach To Accessibility</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We aim to use clear headings, readable text, meaningful link descriptions and understandable form labels. We seek to support keyboard access and useful error messages. Website changes should take accessibility into account.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">This is a statement of our approach, not a claim that an independent accessibility audit has been completed or that every page meets a particular conformance level. We welcome reports of specific barriers and will assess them for correction.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Tell Us What Happened</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Useful reports identify the page or feature, the expected result and what actually happened. A screenshot can help, but is not required. Redact personal information before sending one. If you need a particular reply format, tell us.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">For unresolved concerns about our handling, use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Other Businesses' Websites</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">A supplier or external provider may use its own website and communication tools. We cannot control those interfaces. You can ask that business for assistance and tell us if a barrier prevents you from following an introduction.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/contact">Contact page</a> lists all support routes. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a> guide can also be provided as a starting point when you need a simpler explanation of an engine offer.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
