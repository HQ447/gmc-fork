import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ModelThemeShell from "@/components/model/ModelThemeShell";
import HubHero from "@/components/hub/HubHero";
import HubApplications from "@/components/hub/HubApplications";
import HubTables from "@/components/hub/HubTables";
import HubWhatYouGet from "@/components/hub/HubWhatYouGet";
import HubFaqs from "@/components/hub/HubFaqs";
import PageJsonLd from "@/components/PageJsonLd";
import { getHubData, hubSlugs } from "@/lib/hub";
import { getListingsForEngine } from "@/lib/listingRelationships";

type Params = { engineSlug: string };

export function generateStaticParams() {
  return hubSlugs.map((engineSlug) => ({ engineSlug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const data = getHubData(params.engineSlug);
  if (!data) return {};
  return {
    title: data.seo.title,
    description: data.seo.description,
    alternates: { canonical: `/engines/${params.engineSlug}` },
    robots: { index: true, follow: true },
  };
}

export default function EngineHubPage({ params }: { params: Params }) {
  const data = getHubData(params.engineSlug);
  if (!data) notFound();
  const schema = (data as typeof data & { schema?: string | Record<string, unknown> }).schema;

  return (
    <>
      {schema && <PageJsonLd schema={schema} />}
      <ModelThemeShell>
        <main id="main-content">
          <HubHero data={data} />
          <HubApplications data={data.applications} listings={getListingsForEngine(params.engineSlug)} />
          <HubTables compatibility={data.compatibility} prices={data.prices} />
          <HubWhatYouGet data={data.whatYouGet} />
          <HubFaqs faqs={data.faqs} cta={data.cta} />
        </main>
      </ModelThemeShell>
    </>
  );
}
