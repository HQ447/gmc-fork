"use client";

import BrandBuyingSections from "@/components/brand/BrandBuyingSections";
import { useModelTheme } from "@/components/model/ModelThemeShell";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide } from "@/lib/brandRollout";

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

export default function Bmw1SeriesBeforeYouBuy({ data, priceGuide, subject }: {
  data: BrandBeforeYouOrder;
  priceGuide: BrandRolloutPriceGuide;
  subject: string;
}) {
  const modelTheme = useModelTheme();
  const buyingData = {
    ...data,
    sections: data.sections.map((section) => ({
      ...section,
      after: section.after?.map((paragraph) => paragraph.replace(/full engine price guide/gi, "engine family table")),
    })),
  };
  return (
    <BrandBuyingSections
      data={buyingData}
      priceGuide={priceGuide}
      subject={subject}
      artwork={bmwBuyingArtwork}
      theme={modelTheme?.isDark ? "dark" : "light"}
      linkHubRows
    />
  );
}
