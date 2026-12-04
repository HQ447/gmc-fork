import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/contact.json";

export const metadata: Metadata = {
  title: "Contact ENGINED | Enquiries, Complaints & Supplier Support",
  description: "Find the right ENGINED email for general help, supplier applications, privacy requests and complaints, plus our company details.",
  alternates: { canonical: "/contact" },
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return (
    <ContentPageShell title="Contact ENGINED" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Contact ENGINED about the platform, an enquiry you submitted, supplier membership or how we handle your information. For a specific engine quote or an existing order, contact the supplier concerned.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Choose The Right Contact</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">What you need</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Email</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">General help, website problems or enquiry updates</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:hello@engined.co.uk">hello@engined.co.uk</a></td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Complaints about ENGINED or feedback about a supplier</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:complaints@engined.co.uk">complaints@engined.co.uk</a></td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Privacy questions and personal data rights</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a></td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Supplier applications and network enquiries</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:supplier@engined.co.uk">supplier@engined.co.uk</a></td>
      </tr>
      </tbody></table></div>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Help Us Identify Your Enquiry</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Include your name, the email address Used for your enquiry, its approximate date and an enquiry reference if you have one. For an engine query, the vehicle registration and supplier name may also help. Describe what you need and the best way to reply.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Please do not send payment card details, passwords, identity documents or unnecessary personal information. Remove unrelated personal details from any invoices or screenshots you attach. See our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Questions About An Engine Purchase</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Your supplier confirms stock, engine condition, fitment, final price and delivery. They also handle payment, warranty claims and returns under your contract and applicable law. ENGINED does not have access to a supplier's order system and cannot cancel an order or authorise a refund on their behalf.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">If you are unhappy with a supplier, raise the issue with them in writing. You can also send us relevant evidence so we can assess their continued network membership. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/returns-and-cancellations">Returns and cancellations</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Company Correspondence</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED is a trading name of PRESTIGE AUTO ENGINEERING LTD, company number 17406830, registered in England and Wales.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Registered office: Unit A5 Windsor Road Commercial Estate, Ramsden Heath, Billericay, United Kingdom, CM11 1QE.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">This address is for company correspondence. Do not send engines, returned goods or exchange units here. Agree any collection, inspection or return location with your supplier first.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Before requesting an engine, read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>. Businesses interested in joining should use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/become-a-supplier">Become a supplier</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
