import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import structuredData from "@/data/essentialPageSchemas/supplier-standards.json";

export const metadata: Metadata = {
  title: "Supplier Vetting Standards | UK Engine Network | ENGINED",
  description: "See ENGINED’s company, premises, website and review checks, their limits, and how complaints can affect supplier network membership.",
  alternates: { canonical: "/supplier-standards" },
  robots: { index: true, follow: true },
};

export default function SupplierStandardsPage() {
  return (
    <ContentPageShell title="Our supplier vetting standards" structuredData={structuredData}>
      <p className="mb-5 text-base leading-8 text-ink-700">Every supplier must meet our admission criteria before receiving ENGINED enquiries. The checks establish a business and review baseline; they do not certify individual engines or guarantee a future purchase.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Mandatory admission criteria</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead><tr>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">Requirement</th>
      <th className="border-b bg-slate-50 px-4 py-3 font-semibold text-ink-900">What we require</th>
      </tr></thead><tbody>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">UK company registration</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">A UK-registered company with a Companies House number matching the business applying</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Physical trading location</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">An identifiable physical UK location where the business operates; a correspondence-only address is insufficient</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Business website</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">A working website identifying the business and its engine offering</td>
      </tr>
      <tr>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">Public review record</td>
      <td className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">A qualifying combined review assessment of at least 4.0 out of 5 using available Google, Facebook and Trustpilot feedback</td>
      </tr>
      </tbody></table></div>
      <p className="mb-5 text-base leading-8 text-ink-700">A registered office alone does not establish a real operating location. An online seller without physical trading premises does not meet our requirement. Sole traders without a Companies House company registration do not qualify under these criteria.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">How we assess reviews</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We review available profiles that can be linked to the applicant, considering scores alongside the volume, recency and substance of feedback. We assess the combined record across Google, Facebook and Trustpilot where profiles exist. This is not a claim that each individual platform must display the same score.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Not every supplier has profiles on all three services. Missing profiles are not treated as positive reviews, and unsupported or incomparable ratings cannot establish eligibility. We may ask for clarification where the identity, rating scale or reliability of a profile is unclear.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Public ratings change and are third-party information. Our assessment is not an independently audited rating of the engine being sold or an ENGINED aggregate star rating.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Supplier expertise</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Our network is intended for established engine suppliers, including specialist businesses and workshop operators. Admission does not imply manufacturer approval, an ENGINED technical certification or a guarantee about every employee's qualifications.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">Continuing standards</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">Suppliers must keep their company details, operating location, website and review information current and tell us about material changes. They must give accurate quotes, identify their business and handle buyer data appropriately.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">We may recheck information or investigate concerns. Repeated poor service, substantiated complaints, misleading claims or failure to meet the criteria can result in suspended introductions or removal. See <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/supplier-terms">Supplier terms</a>.</p>
      <h2 className="mb-4 mt-10 border-b border-slate-100 pb-3 text-2xl font-bold tracking-tight text-ink-900">What the checks do not establish</h2>
      <p className="mb-5 text-base leading-8 text-ink-700">We do not test individual engines, verify every mileage or history claim, guarantee financial stability, inspect every transaction or promise a particular warranty outcome. You must still review the specific offer and agree terms with the supplier.</p>
      <p className="mb-5 text-base leading-8 text-ink-700">Use <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/buying-help">Buying help</a>, <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/compare-engine-quotes">Compare engine quotes</a> and <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/warranty">Warranty information</a>. To report a concern, see <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/complaints">Complaints</a>. Businesses can apply through <a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/become-a-supplier">Become a supplier</a>.</p>
      <p className="mb-5 text-base leading-8 text-ink-700"><a className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900" href="/legal">Legal, trust and help information</a></p>
    </ContentPageShell>
  );
}
