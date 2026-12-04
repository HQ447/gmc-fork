"use client";

import BrandBuyingSections from "@/components/brand/BrandBuyingSections";
import { useModelTheme } from "@/components/model/ModelThemeShell";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide } from "@/lib/brandRollout";

const sharedBuyingArtwork = {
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

export default function ModelBeforeYouBuy({
  data,
  priceGuide,
  subject,
}: {
  data: BrandBeforeYouOrder;
  priceGuide: BrandRolloutPriceGuide;
  subject: string;
}) {
  const modelTheme = useModelTheme();
  return (
    <BrandBuyingSections
      data={data}
      priceGuide={priceGuide}
      subject={subject}
      artwork={sharedBuyingArtwork}
      theme={modelTheme?.isDark ? "dark" : "light"}
      allowCandidatePrices
      linkHubRows
    />
  );
}
