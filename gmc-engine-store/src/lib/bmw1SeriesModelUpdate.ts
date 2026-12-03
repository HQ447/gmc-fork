import source from "@/data/bmw-1-series-model-update.json";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide, BrandRolloutPriceRow } from "@/lib/brandRollout";
import { hubSlugs } from "@/lib/hub";
import { SITE_URL } from "@/lib/site";

export type Bmw1SeriesApplication = {
  generation: string;
  start: number;
  end: number | null;
  litres: number[];
  psMin: number;
  psMax: number;
  fuels: string[];
  badges: string;
};

export type Bmw1SeriesFamily = {
  code: string;
  hubHref: string | null;
  hubStatus: "existing-record" | "pending";
  applications: Bmw1SeriesApplication[];
};

export type Bmw1SeriesCompatibility = {
  heading: string;
  intro: string;
  notes: string;
  generations: { id: string; label: string; years: string }[];
  rows: Bmw1SeriesFamily[];
};

const localHubRoutes = new Set(hubSlugs.map((slug) => slug.toLowerCase()));

function localHubHref(href: string | null, status: string): string | null {
  if (status !== "existing-record" || !href) return null;
  const match = /^\/engines\/([a-z0-9-]+)\/?$/.exec(href);
  return match && localHubRoutes.has(match[1].toLowerCase()) ? href : null;
}

const compatibility: Bmw1SeriesCompatibility = {
  ...source.compatibility,
  rows: source.compatibility.rows.map((family) => {
    const hubHref = localHubHref(family.hubHref, family.hubStatus);
    return {
      ...family,
      hubHref,
      hubStatus: hubHref ? "existing-record" : "pending",
    };
  }),
};

const priceRows = source.priceGuide.rows.map((row) => ({
  ...row,
  href: row.stage === "live" ? localHubHref(row.href, "existing-record") : null,
}));

const priceGuide: BrandRolloutPriceGuide = {
  ...source.priceGuide,
  columns: ["Engine family", "Used from", "Reconditioned from", "Application note"],
  rows: priceRows as BrandRolloutPriceRow[],
};

export const bmw1SeriesModelUpdate = {
  ...source,
  compatibility,
  priceGuide,
  beforeYouOrder: source.beforeYouOrder as BrandBeforeYouOrder,
};

type FaqItem = { q: string; a: string };
type SchemaNode = Record<string, unknown>;

export function applyBmw1SeriesFaqPatches<T extends { items: FaqItem[] }>(faqs: T): T {
  // Slot 2 already has a safe registration-lookup answer in the model page; keep it.
  const patchableSlots = new Set([1, 4]);
  return {
    ...faqs,
    items: faqs.items.map((item, index) => {
      const slot = index + 1;
      const patch = bmw1SeriesModelUpdate.faqPatches.find((candidate) => candidate.slot === slot);
      return patch && patchableSlots.has(slot) ? { ...item, a: patch.answer } : item;
    }),
  };
}

export function buildBmw1SeriesSchema(
  schema: string | Record<string, unknown>,
  faqItems: FaqItem[],
): Record<string, unknown> {
  const parsed = (typeof schema === "string" ? JSON.parse(schema) : JSON.parse(JSON.stringify(schema))) as Record<string, unknown>;
  const graph = Array.isArray(parsed["@graph"]) ? (parsed["@graph"] as SchemaNode[]) : [];
  const itemList = graph.find((node) => node["@type"] === "ItemList");
  const faqPage = graph.find((node) => node["@type"] === "FAQPage");

  if (itemList) {
    const existing = Array.isArray(itemList.itemListElement) ? (itemList.itemListElement as SchemaNode[]) : [];
    const namesByPath = new Map<string, string>();
    const namesByCode = new Map<string, string>();

    for (const entry of existing) {
      const item = entry.item as SchemaNode | undefined;
      if (!item || typeof item.name !== "string") continue;
      if (typeof item.url === "string") {
        try {
          namesByPath.set(new URL(item.url).pathname, item.name);
        } catch {
          // Ignore malformed prior URLs; rows below will fall back to their family label.
        }
      } else {
        for (const family of compatibility.rows) {
          if (item.name.includes(family.code)) namesByCode.set(family.code, item.name);
        }
      }
    }

    const siteUrl = SITE_URL.replace(/\/$/, "");
    itemList.numberOfItems = compatibility.rows.length;
    itemList.itemListElement = compatibility.rows.map((family, index) => {
      const href = localHubHref(family.hubHref, family.hubStatus);
      const name = (href && namesByPath.get(href)) || namesByCode.get(family.code) || "BMW " + family.code + " Engines";
      if (href) {
        const canonical = siteUrl + href;
        return {
          "@type": "ListItem",
          position: index + 1,
          item: { "@type": "WebPage", name, url: canonical, "@id": canonical + "#webpage" },
        };
      }
      return { "@type": "ListItem", position: index + 1, item: { "@type": "Thing", name } };
    });
  }

  if (faqPage && Array.isArray(faqPage.mainEntity)) {
    const entities = faqPage.mainEntity as SchemaNode[];
    entities.forEach((entity, index) => {
      const faq = faqItems[index];
      if (faq && entity.name === faq.q) {
        const acceptedAnswer = entity.acceptedAnswer as SchemaNode | undefined;
        if (acceptedAnswer) acceptedAnswer.text = faq.a;
      }
    });
  }

  return parsed;
}
