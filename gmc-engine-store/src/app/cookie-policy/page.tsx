import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/cookie-policy.json";

export const metadata: Metadata = {
  title: "Cookie Policy | Analytics & Privacy Choices | ENGINED",
  description: "Understand ENGINED’s necessary technologies, optional analytics and how to manage cookie choices or ask about the website’s tools.",
  alternates: { canonical: "/cookie-policy" },
  robots: { index: true, follow: true },
};

export default function CookiePolicyPage() {
  return (
    <ContentPageShell title="Cookie Policy" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">This policy explains cookies and similar technologies Used with ENGINED. It should be read with our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy policy</a>, which identifies the operator, purposes and your data rights.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What Cookies And Similar Technologies Do</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Cookies are small records stored on a device. Similar technologies can store or access information in a browser or send information about how a page is Used. These tools may support security, remember choices or measure website activity.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Different tools can have different providers, durations and purposes. A technology's label alone does not determine whether it needs consent.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Categories On ENGINED</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Category</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Purpose</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Our approach</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Strictly necessary</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Security, essential website functions and remembering privacy choices</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Used where needed to operate the service or honour a requested setting</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Optional analytics</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Understand website use and improve pages or enquiry journeys</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Enabled only after consent under our chosen configuration</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Optional external features</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Features or embedded content that may involve another provider</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Where consent is required, optional storage or access is held back until permission is given</td>
      </tr>
      </tbody></table></div>
      <p className="mb-5 text-base leading-8 text-ink-700">We do not treat submitting an enquiry, continuing to browse or accepting our Terms as consent to optional analytics. Necessary enquiry processing and registration lookup are not permission for unrelated tracking.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Analytics</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Analytics tools, such as Google Analytics where configured, can measure visits, page use and interactions. We use an opt-in approach for optional analytics technologies. Declining them should not prevent you from reading engine guidance or making a standard enquiry.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We do not intentionally put names, email addresses, telephone numbers, vehicle registrations or message contents into analytics event data. Our published settings and controls must reflect the actual implementation.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Managing Your Choices</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Use the website's cookie controls to accept or reject optional categories and revisit your choice through the “Cookie settings” control. Withdrawal should stop future optional storage or access that relies on consent; it does not reverse processing that was lawful before withdrawal.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Browser settings also let you inspect or remove cookies. Blocking all storage can affect necessary functions or cause preference requests to appear again. Browser deletion does not necessarily erase records already held by an analytics provider.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Provider And Duration Information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">The cookie settings panel should identify the live technologies, providers, purposes and durations Used on this website. For questions about a specific item or a copy of the current details, email <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Links to third-party websites and communication services, including WhatsApp where Used, are governed by those providers' own notices when you use them. We cannot set their independent website policies.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Changes And Contact</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Tools can change as the website develops. We update this policy and the live settings information when relevant. For questions, use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/contact">Contact</a>. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/privacy-policy">Privacy</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a> for the wider enquiry context.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
