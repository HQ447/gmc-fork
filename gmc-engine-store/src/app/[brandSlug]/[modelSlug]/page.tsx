import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ModelThemeShell from "@/components/model/ModelThemeShell";
import ModelHero from "@/components/model/ModelHero";
import ModelFeatured from "@/components/model/ModelFeatured";
import ModelEngineTable from "@/components/model/ModelEngineTable";
import ModelEngineFitted from "@/components/model/ModelEngineFitted";
import ModelCompatibleListings from "@/components/model/ModelCompatibleListings";
import ModelPriceGuide from "@/components/model/ModelPriceGuide";
import Bmw1SeriesEngineCompatibility from "@/components/model/Bmw1SeriesEngineCompatibility";
import Bmw1SeriesBeforeYouBuy from "@/components/model/Bmw1SeriesBeforeYouBuy";
import ModelBeforeYouBuy from "@/components/model/ModelBeforeYouBuy";
import ModelUsedGenerations from "@/components/model/ModelUsedGenerations";
import ModelFaqs from "@/components/model/ModelFaqs";
import ModelCta from "@/components/model/ModelCta";
import type { QuoteOptions } from "@/components/quote/QuoteForm";
import PageJsonLd from "@/components/PageJsonLd";
import { getModelData, modelSlugs } from "@/lib/model";
import { buildModelFittedEngineData } from "@/lib/modelFittedEngineData";
import { getModelBeforeYouOrder } from "@/lib/modelBeforeYouOrder";
import { getListingsForModel, withModelEngineRowLinks } from "@/lib/listingRelationships";
import { applyBmw1SeriesFaqPatches, buildBmw1SeriesSchema, bmw1SeriesModelUpdate } from "@/lib/bmw1SeriesModelUpdate";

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
  const isBmw1Series = params.brandSlug === "bmw-engines" && params.modelSlug === "1-series";
  const modelBeforeYouOrder = isBmw1Series ? undefined : getModelBeforeYouOrder(params.brandSlug, params.modelSlug);
  const fittedEngineData = isBmw1Series ? undefined : buildModelFittedEngineData(data);
  const compatibleListings = getListingsForModel(params.brandSlug, params.modelSlug);
  const engineTable = {
    ...data.engineTable,
    rows: withModelEngineRowLinks(data.engineTable.rows, compatibleListings),
  };
  const sourceSchema = (data as typeof data & { schema?: string | Record<string, unknown> }).schema;
  const patchedFaqs = isBmw1Series ? applyBmw1SeriesFaqPatches(data.faqs) : data.faqs;
  const faqs = isBmw1Series
    ? { ...patchedFaqs, items: patchedFaqs.items.filter((_item, index) => [0, 1, 2, 4].includes(index)) }
    : patchedFaqs;
  const schema = isBmw1Series && sourceSchema
    ? buildBmw1SeriesSchema(sourceSchema, faqs.items)
    : sourceSchema;
  const bmwQuoteOptions: QuoteOptions | undefined = isBmw1Series ? {
    brand: "BMW",
    heading: "Get Supplier Quotes For Your BMW 1 Series Engine",
    note: "BMW 1 Series replacement engine enquiry. Confirm the generation, full engine code, exact specification and included components with your chosen supplier.",
    requestService: true,
    returnFocusId: "bmw1-series-model-quote",
  } : undefined;
  const faqFitmentOptions = bmwQuoteOptions ? { ...bmwQuoteOptions, returnFocusId: "bmw1-series-faq-fitment" } : undefined;

  return (
    <>
      {schema && <PageJsonLd schema={schema} />}
      <ModelThemeShell>
        <main id="main-content">
          <ModelHero data={data.hero} trustBadges={data.hero.trustBadges} />
          <ModelFeatured data={data.featured} />
          {isBmw1Series
            ? <Bmw1SeriesEngineCompatibility data={bmw1SeriesModelUpdate.compatibility} />
            : fittedEngineData
              ? <ModelEngineFitted data={fittedEngineData} brand={data.hero.brand} model={data.hero.model} subject={`${data.hero.brand} ${data.hero.model}`} />
              : <ModelEngineTable data={engineTable} />}
          <ModelCompatibleListings brand={data.hero.brand} model={data.hero.model} listings={compatibleListings} headerImage={isBmw1Series ? "/images/models/generic-compatibility-engine.png" : data.featured.engines[0]?.image} />
          {!isBmw1Series && <ModelPriceGuide data={data.priceGuide} />}
          {!isBmw1Series && <ModelUsedGenerations usedVsRecon={data.usedVsRecon} generations={data.generations} />}
          {isBmw1Series && (
            <Bmw1SeriesBeforeYouBuy
              data={bmw1SeriesModelUpdate.beforeYouOrder}
              priceGuide={bmw1SeriesModelUpdate.priceGuide}
              subject={bmw1SeriesModelUpdate.subject}
            />
          )}
          {!isBmw1Series && modelBeforeYouOrder && (
            <ModelBeforeYouBuy
              data={modelBeforeYouOrder.beforeYouOrder}
              priceGuide={modelBeforeYouOrder.priceGuide}
              subject={modelBeforeYouOrder.subject}
            />
          )}
          <ModelFaqs
            data={faqs}
            related={data.related}
            artwork={isBmw1Series ? "/images/models/bmw-front-faq-artwork.jpeg" : undefined}
            fitmentOptions={faqFitmentOptions}
            fitmentHeading={isBmw1Series ? "Find the right BMW 1 Series engine in under a minute" : undefined}
          />
          {!isBmw1Series && <ModelCta data={data.cta} id={modelBeforeYouOrder ? "supplier-quote" : undefined} quoteOptions={bmwQuoteOptions} />}
        </main>
      </ModelThemeShell>
    </>
  );
}
