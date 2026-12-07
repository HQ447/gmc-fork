import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EngineHubContent from "@/components/hub/EngineHubContent";
import { getHubData, hubSlugs } from "@/lib/hub";
import { engineHubHref } from "@/lib/engineRoutes";

type Params = { engineSlug: string };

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

export function generateStaticParams() {
  return hubSlugs.map((engineSlug) => ({ engineSlug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const data = getHubData(params.engineSlug);
  if (!data) return {};
  return {
    title: data.seo.title,
    description: data.seo.description,
    alternates: { canonical: engineHubHref(params.engineSlug) },
    robots: { index: true, follow: true },
  };
}

export default function EngineHubPage({ params }: { params: Params }) {
  const data = getHubData(params.engineSlug);
  if (!data) notFound();
  return <EngineHubContent engineSlug={params.engineSlug} data={data} />;
}
