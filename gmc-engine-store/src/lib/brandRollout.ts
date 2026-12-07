import hubPage from "@/data/hubPage.json";
import audi from "@/data/brand-rollout-updates/audi-brand-update.json";
import citroen from "@/data/brand-rollout-updates/citroen-brand-update.json";
import fiat from "@/data/brand-rollout-updates/fiat-brand-update.json";
import ford from "@/data/brand-rollout-updates/ford-brand-update.json";
import honda from "@/data/brand-rollout-updates/honda-brand-update.json";
import hyundai from "@/data/brand-rollout-updates/hyundai-brand-update.json";
import jaguar from "@/data/brand-rollout-updates/jaguar-brand-update.json";
import kia from "@/data/brand-rollout-updates/kia-brand-update.json";
import landRover from "@/data/brand-rollout-updates/land-rover-brand-update.json";
import mercedesBenz from "@/data/brand-rollout-updates/mercedes-benz-brand-update.json";
import mg from "@/data/brand-rollout-updates/mg-brand-update.json";
import mini from "@/data/brand-rollout-updates/mini-brand-update.json";
import mitsubishi from "@/data/brand-rollout-updates/mitsubishi-brand-update.json";
import mazda from "@/data/brand-rollout-updates/mazda-brand-update.json";
import nissan from "@/data/brand-rollout-updates/nissan-brand-update.json";
import peugeot from "@/data/brand-rollout-updates/peugeot-brand-update.json";
import renault from "@/data/brand-rollout-updates/renault-brand-update.json";
import seat from "@/data/brand-rollout-updates/seat-brand-update.json";
import suzuki from "@/data/brand-rollout-updates/suzuki-brand-update.json";
import skoda from "@/data/brand-rollout-updates/skoda-brand-update.json";
import toyota from "@/data/brand-rollout-updates/toyota-brand-update.json";
import vauxhall from "@/data/brand-rollout-updates/vauxhall-brand-update.json";
import volkswagen from "@/data/brand-rollout-updates/volkswagen-brand-update.json";
import volvo from "@/data/brand-rollout-updates/volvo-brand-update.json";

export type BrandRolloutPriceRow = {
  id: string;
  engine: string;
  used: number | null;
  reconditioned: number | null;
  href?: string | null;
  note: string;
  stage: string;
  status: string;
};

export type BrandRolloutPriceGuide = {
  heading: string;
  intro: string;
  columns: string[];
  updated: string;
  rows: BrandRolloutPriceRow[];
  footnote: string;
};

export type BrandBuyingSectionCopy = {
  heading: string;
  paragraphs: string[];
  after?: string[];
  listLabel?: string;
  items?: string[];
};

export type BrandBeforeYouOrder = {
  label: string;
  displayTitle: string;
  intro: string;
  sections: BrandBuyingSectionCopy[];
  closingNote: string;
  summaryGuide: {
    rows: { id: string; label: string }[];
    footnote: string;
    summaryText?: string;
    datePrefix?: "updated" | "dated" | "none";
  };
};

export type BrandRolloutUpdate = {
  brand: string;
  brandUrl: string;
  priceGuide: BrandRolloutPriceGuide;
  beforeYouOrder: BrandBeforeYouOrder;
};

const updates = {
  "audi-engines": audi,
  "citroen-engines": citroen,
  "fiat-engines": fiat,
  "ford-engines": ford,
  "honda-engines": honda,
  "hyundai-engines": hyundai,
  "jaguar-engines": jaguar,
  "kia-engines": kia,
  "land-rover-engines": landRover,
  "mercedes-benz-engines": mercedesBenz,
  "mg-engines": mg,
  "mini-engines": mini,
  "mitsubishi-engines": mitsubishi,
  "mazda-engines": mazda,
  "nissan-engines": nissan,
  "peugeot-engines": peugeot,
  "renault-engines": renault,
  "seat-engines": seat,
  "suzuki-engines": suzuki,
  "skoda-engines": skoda,
  "toyota-engines": toyota,
  "vauxhall-engines": vauxhall,
  "volkswagen-engines": volkswagen,
  "volvo-engines": volvo,
} satisfies Record<string, BrandRolloutUpdate>;

const localHubSlugs = new Set(Object.keys(hubPage).map((slug) => slug.toLowerCase()));

function isLocalHubRoute(href: string | null | undefined): href is string {
  if (!href) return false;
  const match = /^\/engines\/([a-z0-9-]+)\/?$/.exec(href);
  return Boolean(match && localHubSlugs.has(match[1].toLowerCase()));
}

export function getBrandRolloutUpdate(slug: string): BrandRolloutUpdate | undefined {
  const update = updates[slug as keyof typeof updates];
  if (!update || update.brandUrl.replace(/\/$/, "") !== `/${slug}`) return undefined;

  return {
    ...update,
    priceGuide: {
      ...update.priceGuide,
      rows: update.priceGuide.rows.map((row) => ({
        ...row,
        // Only keep a pack link when its target is represented in the local hub data.
        href: row.status === "Approved" && row.stage === "live" && isLocalHubRoute(row.href) ? row.href : null,
      })),
    },
  };
}
