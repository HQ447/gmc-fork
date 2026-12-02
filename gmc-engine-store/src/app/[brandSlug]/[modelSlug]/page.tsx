import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ModelThemeShell from "@/components/model/ModelThemeShell";
import ModelHero from "@/components/model/ModelHero";
import ModelFeatured from "@/components/model/ModelFeatured";
import ModelEngineTable from "@/components/model/ModelEngineTable";
import ModelCompatibleListings from "@/components/model/ModelCompatibleListings";
import ModelPriceGuide from "@/components/model/ModelPriceGuide";
import ModelUsedGenerations from "@/components/model/ModelUsedGenerations";
import ModelFaqs from "@/components/model/ModelFaqs";
import ModelRelated from "@/components/model/ModelRelated";
import ModelCta from "@/components/model/ModelCta";
import PageJsonLd from "@/components/PageJsonLd";
import { getModelData, modelSlugs } from "@/lib/model";
import { getListingsForModel, withModelEngineRowLinks } from "@/lib/listingRelationships";

type Params = { brandSlug: string; modelSlug: string };

export function generateStaticParams() {
  return modelSlugs.flatMap((modelSlug) => {
    const model = getModelData(modelSlug);
    return model ? [{ brandSlug: model.brandSlug, modelSlug: model.slug }] : [];
  });
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const data = getModelData(params.modelSlug);
  if (!data || data.brandSlug !== params.brandSlug) return {};
  return {
    title: data.seo.title,
    description: data.seo.description,
    alternates: { canonical: `/${params.brandSlug}/${params.modelSlug}` },
    robots: { index: true, follow: true },
  };
}

export default function ModelPage({ params }: { params: Params }) {
  const data = getModelData(params.modelSlug);
  if (!data || data.brandSlug !== params.brandSlug) notFound();
  const compatibleListings = getListingsForModel(params.brandSlug, params.modelSlug);
  const engineTable = {
    ...data.engineTable,
    rows: withModelEngineRowLinks(data.engineTable.rows, compatibleListings),
  };
  const schema = (data as typeof data & { schema?: string | Record<string, unknown> }).schema;

  return (
    <>
      {schema && <PageJsonLd schema={schema} />}
      <ModelThemeShell>
        <main id="main-content">
          <ModelHero data={data.hero} trustBadges={data.hero.trustBadges} />
          <ModelFeatured data={data.featured} />
          <ModelEngineTable data={engineTable} />
          <ModelCompatibleListings brand={data.hero.brand} model={data.hero.model} listings={compatibleListings} />
          <ModelPriceGuide data={data.priceGuide} />
          <ModelUsedGenerations usedVsRecon={data.usedVsRecon} generations={data.generations} />
          <ModelFaqs data={data.faqs} />
          <ModelRelated data={data.related} image={data.hero.carImage} imageLight={data.hero.carImageLight} />
          <ModelCta data={data.cta} />
        </main>
      </ModelThemeShell>
    </>
  );
}
