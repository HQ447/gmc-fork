import source from "@/data/model-before-you-order.json";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide } from "@/lib/brandRollout";
import { hubSlugs } from "@/lib/hub";

export type ModelBeforeYouOrderUpdate = {
  subject: string;
  beforeYouOrder: BrandBeforeYouOrder;
  priceGuide: BrandRolloutPriceGuide;
};

const updates = source as Record<string, ModelBeforeYouOrderUpdate>;
const localHubRoutes = new Set(hubSlugs.map((slug) => slug.toLowerCase()));

function localHubHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const match = /^\/engines\/([a-z0-9-]+)\/?$/.exec(href);
  return match && localHubRoutes.has(match[1].toLowerCase()) ? href : null;
}

export function getModelBeforeYouOrder(brandSlug: string, modelSlug: string): ModelBeforeYouOrderUpdate | undefined {
  const update = updates[`${brandSlug}/${modelSlug}`];
  if (!update) return undefined;

  return {
    ...update,
    priceGuide: {
      ...update.priceGuide,
      rows: update.priceGuide.rows.map((row) => ({ ...row, href: localHubHref(row.href) })),
    },
  };
}
