import Image from "next/image";
import Link from "next/link";
import ModelThemeShell from "@/components/model/ModelThemeShell";
import HubHero from "@/components/hub/HubHero";
import HubApplications from "@/components/hub/HubApplications";
import HubTables from "@/components/hub/HubTables";
import HubWhatYouGet from "@/components/hub/HubWhatYouGet";
import HubFaqs from "@/components/hub/HubFaqs";
import BrandBuyingSections from "@/components/brand/BrandBuyingSections";
import hubBuyingDataBySlug from "@/data/hub-buying";
import PageJsonLd from "@/components/PageJsonLd";
import type { ResolvedHubPageData } from "@/lib/hub";
import { getListingsForEngine, modelLinksForCompatibility } from "@/lib/listingRelationships";
import { brandLogoForName } from "@/lib/brandLogos";
import { withApplicationModelImages } from "@/lib/applicationModelImages";

const sharedBeforeYouOrderArtwork = {
  components: {
    light: "/images/brand-buying/shared/engine-light.jpg",
    dark: "/images/brand-buying/shared/engine-dark.jpg",
  },
  delivery: {
    light: "/images/brand-buying/shared/garage-light.jpg",
    dark: "/images/brand-buying/shared/garage-dark.jpg",
  },
  returns: {
    light: "/images/brand-buying/shared/returns-light.jpg",
    dark: "/images/brand-buying/shared/returns-dark.jpg",
  },
};

export default function EngineHubContent({ engineSlug, data }: { engineSlug: string; data: ResolvedHubPageData }) {
  const schema = (data as typeof data & { schema?: string | Record<string, unknown> }).schema;
  const hubBuyingData = hubBuyingDataBySlug[engineSlug];
  if (!hubBuyingData) throw new Error(`Missing Before You Order content for hub ${engineSlug}`);
  const engineArtwork = engineSlug === "om651"
    ? "/images/engines/Mercedes/mercedes-om651-engine-hub-cropped.webp"
    : data.hero.heroImage;
  const applications = withApplicationModelImages(data.applications, data.hero.brand);

  return (
    <>
      {schema && <PageJsonLd schema={schema} />}
      <ModelThemeShell>
        <main id="main-content">
          <HubHero data={data} />
          <HubApplications data={applications} listings={getListingsForEngine(engineSlug)} brandName={data.hero.brand} />
          <HubTables compatibility={data.compatibility} prices={data.prices} />
          <HubWhatYouGet data={data.whatYouGet} />
          <BrandBuyingSections
            hubData={hubBuyingData}
            artwork={{ engine: { light: engineArtwork, dark: engineArtwork }, ...sharedBeforeYouOrderArtwork }}
            quoteHref={data.cta.buttonHref}
            quoteLink={<Link href={data.cta.buttonHref}>Request a quote</Link>}
            modelHref={(make, model) => {
              const makePrefix = `${make} `;
              const modelName = model.toLowerCase().startsWith(makePrefix.toLowerCase()) ? model.slice(makePrefix.length) : model;
              const matches = modelLinksForCompatibility(make, modelName);
              return matches.length === 1 ? matches[0].href : undefined;
            }}
            brandLogo={(make) => {
              const logo = brandLogoForName(make);
              return logo ? <Image src={logo} alt="" width={28} height={28} /> : null;
            }}
          />
          <HubFaqs faqs={data.faqs} cta={data.cta} />
        </main>
      </ModelThemeShell>
    </>
  );
}
