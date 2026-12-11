import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BrandHero from "@/components/BrandHero";
import BrandHowItWorks from "@/components/brand/BrandHowItWorks";
import BrandFeaturedEngines from "@/components/brand/BrandFeaturedEngines";
import BrandShopByModel from "@/components/brand/BrandShopByModel";
import BrandEngineFamilies from "@/components/brand/BrandEngineFamilies";
import BrandPriceGuide from "@/components/brand/BrandPriceGuide";
import BrandBuyingSections from "@/components/brand/BrandBuyingSections";
import BrandUsedVsRecon from "@/components/brand/BrandUsedVsRecon";
import BrandAbout from "@/components/brand/BrandAbout";
import BrandWarrantyDelivery from "@/components/brand/BrandWarrantyDelivery";
import BrandFaqs from "@/components/brand/BrandFaqs";
import BrandCta from "@/components/brand/BrandCta";
import BrandWhyUse from "@/components/brand/BrandWhyUse";
import PageJsonLd from "@/components/PageJsonLd";
import { brandSlugs, getBrandData } from "@/lib/brand";
import { getBrandRolloutUpdate } from "@/lib/brandRollout";
import bmwBrandUpdate from "@/data/bmw-brand-update.json";

const bmwBuyingArtwork = {
  header: {
    light: "/images/brand-buying/bmw/car-hero-light.jpg",
    dark: "/images/brand-buying/bmw/car-hero-dark.jpg",
  },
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

export function generateStaticParams() {
  return brandSlugs.map((brandSlug) => ({ brandSlug }));
}

export function generateMetadata({ params }: { params: { brandSlug: string } }): Metadata {
  const data = getBrandData(params.brandSlug);
  if (!data) return {};
  return {
    title: data.seo.title,
    description: data.seo.description,
    alternates: { canonical: `/${params.brandSlug}` },
    robots: { index: true, follow: true },
  };
}

export default function BrandPage({ params }: { params: { brandSlug: string } }) {
  const data = getBrandData(params.brandSlug);
  if (!data) notFound();
  const schema = (data as typeof data & { schema?: string | Record<string, unknown> }).schema;
  const brandUpdate = params.brandSlug === "bmw-engines" ? bmwBrandUpdate : getBrandRolloutUpdate(params.brandSlug);
  const waveOneBrands = new Set(["ford-engines", "kia-engines", "mazda-engines", "skoda-engines"]);
  const isWaveOneBrand = waveOneBrands.has(params.brandSlug);
  const heroModels = data.shopByModel.models.map((model) => {
    const imageUrl = new URL(model.image, "https://engined.local");
    const source = imageUrl.searchParams.get("src") ?? model.image;
    return { image: model.image, imageUrl, source };
  });
  const unsafeHeroSource = (source: string) =>
    /(?:white|silver|platinum|pearl|modelpage_car)/i.test(source) ||
    (params.brandSlug === "kia-engines" && /kia-carens/i.test(source));
  const nonPaleHeroModels = heroModels.filter(({ source }) => !unsafeHeroSource(source));
  const heroCarImages = (isWaveOneBrand && nonPaleHeroModels.length >= 5 ? nonPaleHeroModels : heroModels)
    .map(({ image, imageUrl, source }) => {
      if (isWaveOneBrand && !unsafeHeroSource(source) && imageUrl.pathname === "/api/images/cutout") {
        imageUrl.searchParams.set("variant", "hero");
        return `${imageUrl.pathname}${imageUrl.search}`;
      }
      return image;
    })
    .slice(0, 5);

  return (
    <>
      {schema && <PageJsonLd schema={schema} />}
      <main id="main-content">
        <BrandHero data={data.hero as typeof data.hero & { heading?: string }} carImages={heroCarImages} />
        <BrandShopByModel data={data.shopByModel} brand={data.hero.brand} />
        <BrandFeaturedEngines data={data.featuredEngines} brand={data.hero.brand} brandSlug={params.brandSlug} />
        <BrandEngineFamilies data={data.engineFamilies} brand={data.hero.brand} brandSlug={params.brandSlug} />
        <BrandHowItWorks data={data.howItWorks} brand={data.hero.brand} />
        <BrandPriceGuide
          data={data.priceGuide}
          brand={data.hero.brand}
          approvedGuide={brandUpdate?.priceGuide}
          existingRows={params.brandSlug === "bmw-engines" ? undefined : data.priceGuide.rows}
        />
        <BrandUsedVsRecon data={data.usedVsRecon} brand={data.hero.brand} />
        <BrandAbout data={data.about} brand={data.hero.brand} />
        <BrandWarrantyDelivery data={data.warrantyDelivery} brand={data.hero.brand} />
        {brandUpdate && <BrandBuyingSections
          data={brandUpdate.beforeYouOrder}
          priceGuide={brandUpdate.priceGuide}
          subject={data.hero.brand}
          artwork={bmwBuyingArtwork}
        />}
        <BrandFaqs data={data.faqs} brand={data.hero.brand} />
        <BrandWhyUse brand={data.hero.brand} />
        <BrandCta data={data.cta} brand={data.hero.brand} />
      </main>
    </>
  );
}
