import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/privacy-policy.json";

export const metadata: Metadata = {
  title: "Privacy Policy | Enquiry Sharing & Your Rights | ENGINED",
  description: "Learn what ENGINED collects, how enquiries reach up to 10 suppliers, why we use your data and how to exercise your privacy rights.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <ContentPageShell title="Privacy policy" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">This policy explains how ENGINED handles personal information when you browse our website, request engine quotes, contact us or apply as a supplier. It covers our processing; suppliers and other websites have their own notices.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">1. Who is responsible</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">ENGINED is a trading name of PRESTIGE AUTO ENGINEERING LTD, company number 17406830, registered in England and Wales. Registered office: Unit A5 Windsor Road Commercial Estate, Ramsden Heath, Billericay, United Kingdom, CM11 1QE.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We act as controller for information we process to operate ENGINED. Send privacy questions and rights requests to <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a>, or write to the registered office marked “ENGINED privacy”.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">2. Information we collect and its sources</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">You may provide your name, email, telephone number, postcode, vehicle registration, vehicle and engine details, enquiry preferences and messages. A registration lookup provider can return vehicle specification information used to help identify your requirements. Registration lookup is not a fitment guarantee.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We process messages, attachments and correspondence you send by email or available contact channels, including WhatsApp where used. Please avoid sending identity documents, payment details, sensitive personal information or unrelated third-party data.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Website and security systems may process IP address, device and browser information, request times, page activity and error logs. Analytics tools can provide usage information according to your cookie choices. Our <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/cookie-policy">Cookie policy</a> explains the categories and controls.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Supplier applications can include company and trading information, named contact details, website links, review profiles and verification correspondence. We may check public business and review information and receive feedback from buyers or suppliers about an enquiry or complaint.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">3. Purposes and lawful bases</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Purpose</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Basis</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Handle your requested introduction, match your requirements and send necessary enquiry updates</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Performance of our requested platform service, including steps taken at your request</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Share necessary enquiry details with suitable suppliers so they can quote</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Performance of that requested introduction service</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Respond to general questions, investigate complaints and maintain supplier standards</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Legitimate interests in operating a reliable service and resolving concerns</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Protect systems, prevent misuse and maintain necessary operational records</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Legitimate interests in security and responsible administration</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Fulfil a specific legal duty or valid compulsory disclosure requirement</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Legal obligation where applicable</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Use optional analytics storage or access technologies under our consent-based configuration</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Consent</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Send optional promotional messages, if separately offered and requested</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Consent where required; requesting quotes is not blanket marketing permission</td>
      </tr>
      </tbody></table></div>
      <p className="mb-5 text-base leading-8 text-ink-700">Where relying on legitimate interests, we consider necessity and your rights. You may object. If information is needed to deliver your enquiry, not providing it can prevent an introduction; you can still read public guidance without submitting an enquiry.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">4. Sharing with suppliers</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Your name, contact details, relevant location and vehicle or engine requirements may be shared with suitable suppliers. Up to 10 suppliers may contact you about one enquiry. The actual number depends on suitability and availability. Suppliers may respond using the contact methods you provide, including telephone, email or WhatsApp where appropriate.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">This sharing is the purpose of the quote request. It is not an order or permission for unrelated marketing. Suppliers receiving the information act as independent controllers for their own quote and purchase handling, not merely as ENGINED processors. They must explain their own uses and retention.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Ask us if you want information about the suppliers that received your enquiry. You can ask us to stop further sharing; this does not automatically delete information already lawfully received by a supplier. Contact that supplier about its processing, and contact us if you need help identifying it.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">5. Other recipients</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We use service providers for website hosting, technical operations, registration lookup, CRM and enquiry administration, email delivery and analytics. Access is limited to the role required. A provider's controller or processor role depends on its function and contractual terms. When you communicate through a service such as WhatsApp, that service also processes information under its own terms.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Professional advisers, authorities or other recipients may receive limited information where reasonably necessary for legal obligations, claims, security or a lawful business reorganisation. We do not give suppliers permission to resell your enquiry or use it for unrelated promotional lists.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">6. International processing</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Some technology or communications providers may process information outside the UK. Where a restricted transfer occurs, an appropriate lawful mechanism must apply, such as UK adequacy arrangements or approved contractual safeguards with the required assessment. You may ask us about relevant destinations and safeguards and request a copy or description, subject to lawful redaction.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We do not promise that every provider or communication remains within the UK.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">7. How long information is kept</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We retain identifiable information only for as long as needed for the purpose, taking account of the enquiry's status, follow-up requests, complaints, security needs and applicable legal requirements.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Enquiry and correspondence records are assessed by whether the introduction or related issue remains active and whether limited records are needed to address a complaint or establish or defend a claim. Supplier verification records are assessed by active participation and any continuing compliance or dispute need. Security logs are assessed by operational and incident investigation needs. Consent records are kept as necessary to demonstrate choices and honour them; analytics settings determine their own configured retention.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Records no longer needed are deleted or anonymised under our retention procedures. A specific unresolved claim or legal obligation can require limited retention beyond the routine period. Suppliers apply their own retention rules. Ask <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="mailto:gdpr@engined.co.uk">gdpr@engined.co.uk</a> about the criteria applicable to your record.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">8. Your rights</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Depending on the circumstances, you can ask for access, correction, erasure, restriction or portability of your personal information. You can object to processing based on legitimate interests and to direct marketing. Where consent is the basis, you may withdraw it without affecting the lawfulness of earlier processing.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We may need proportionate identity confirmation. We generally respond within one month; lawful extensions and exceptions can apply and we will explain them where relevant. We do not routinely charge for rights requests; the law allows limited exceptions.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">You can complain to the UK Information Commissioner's Office through <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="https://ico.org.uk/make-a-complaint/">its complaints page</a>. You do not have to contact us first, although we welcome the opportunity to address your concern.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">9. Security, matching and children</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We apply proportionate measures to protect information and limit access. No system is entirely risk-free. Do not send unnecessary sensitive information through enquiry fields.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Matching may use vehicle requirements, location and supplier suitability. An introduction does not itself approve credit, place an order or make a decision with legal or similarly significant effects about you. You can ask for help with an unsuitable match.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">The enquiry service is intended for adults aged 18 or over. If you believe a child has submitted information, contact our privacy email so we can review it.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">10. Changes and related information</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We update this notice when processing changes and provide additional notice where appropriate. Read <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/how-it-works">How it works</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/terms-and-conditions">Terms</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/cookie-policy">Cookies</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>. Other brands operated by the same company may process data differently; their notices apply to their services.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
