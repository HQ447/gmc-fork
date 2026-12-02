import modelPage from "@/data/modelPage.json";
import { pageContext, resolveLinks } from "@/lib/links";
import { resolveModelImages } from "@/lib/imageMapping";

/** Use one representative record shape rather than a union of all 185 model JSON records. */
type ModelPageShape = typeof modelPage["c-class"];
export type ModelPageData = ModelPageShape & {
  hero: ModelPageShape["hero"] & { heading?: string; bullets?: string[] };
  schema?: string | Record<string, unknown>;
};

const modelRecords = modelPage as unknown as Record<string, ModelPageData>;
export const modelSlugs = Object.keys(modelRecords);

export function getModelData(slug: string): ModelPageData | undefined {
  const data = modelRecords[slug];
  return data && resolveModelImages(resolveLinks(data, pageContext(data.brandSlug, data.slug)), data.brandSlug, data.slug);
}
