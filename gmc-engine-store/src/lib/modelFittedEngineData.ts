import metadataSource from "@/data/model-engine-family-metadata.json";
import { engineHubHref } from "@/lib/engineRoutes";
import { hubSlugs } from "@/lib/hub";
import type { ModelPageData } from "@/lib/model";
import type { ModelEngineApplication, ModelEngineCompatibilityData, ModelEngineFamily } from "@/lib/modelEngineCompatibility";

type FamilyMetadata = { litres?: number[]; fuel?: string; href?: string };
const familyMetadata = metadataSource as Record<string, Record<string, FamilyMetadata>>;
const localHubRoutes = new Set(hubSlugs.map((slug) => slug.toLowerCase()));
const hubSlugsByEngineCode = new Map<string, string | null>();
for (const slug of hubSlugs) {
  const key = slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  hubSlugsByEngineCode.set(key, hubSlugsByEngineCode.has(key) ? null : slug);
}
const badEngineRows = /no core engines|\(excluded\)/i;

function localHubHref(href: string | undefined): string | null {
  if (!href) return null;
  const match = /^\/engines\/([a-z0-9-]+)\/?$/.exec(href);
  return match && localHubRoutes.has(match[1].toLowerCase()) ? engineHubHref(match[1]) : null;
}

function hubHrefForCode(code: string): string | null {
  const slug = hubSlugsByEngineCode.get(code.toLowerCase().replace(/[^a-z0-9]/g, ""));
  return slug ? engineHubHref(slug) : null;
}

function parseYears(value: string | undefined) {
  if (!value || badEngineRows.test(value)) return { start: null, end: null, current: false };
  const years = value.match(/\b(?:19|20)\d{2}\b/g)?.map(Number) ?? [];
  if (!years.length) return { start: null, end: null, current: false };
  const current = /present|current|ongoing|now|\+/i.test(value);
  return {
    start: years[0],
    end: current ? null : years[years.length - 1],
    current,
  };
}

function parseOutput(value: string | undefined) {
  if (!value || /combined|varies|not listed|not verified|\?/i.test(value)) return { psMin: null, psMax: null };
  const values = value.match(/\d{2,3}/g)?.map(Number).filter((item) => item >= 40 && item <= 1000) ?? [];
  if (!values.length) return { psMin: null, psMax: null };
  return { psMin: Math.min(...values), psMax: Math.max(...values) };
}

function parseLitres(value: string | undefined, fallback: number[] = []) {
  if (!value) return fallback;
  const values = value.match(/(?<![\d.])([0-8]\.\d)(?!\d)/g)
    ?.map(Number)
    .filter((item) => item > 0 && item <= 8) ?? [];
  return [...new Set(values)].sort((a, b) => a - b).length ? [...new Set(values)].sort((a, b) => a - b) : fallback;
}

function normalizeFuel(value: string | undefined): string[] {
  if (!value) return [];
  const result: string[] = [];
  const normalized = value.toLowerCase();
  if (/mild.?hybrid|mhev|\betsi\b/.test(normalized)) result.push(/diesel|tdi|cdi|dci/.test(normalized) ? "Diesel mild hybrid" : "Petrol mild hybrid");
  else {
    if (/diesel|\btdi\b|\bcdti\b|\bdci\b|\bhdi\b|\btdci\b|\bcrdi\b|\bd-4d\b/.test(normalized)) result.push("Diesel");
    if (/petrol|gasoline|\btsi\b|\btfsi\b|\bfsi\b|\btce\b|\bt-gdi\b|\bgdi\b/.test(normalized)) result.push("Petrol");
  }
  if (/plug.?in|\bphev\b/.test(normalized)) result.push("Plug-in hybrid");
  else if (/\bhybrid\b/.test(normalized) && !/mild.?hybrid/.test(normalized)) result.push("Hybrid");
  if (/electric|\bbev\b/.test(normalized)) result.push("Electric");
  if (/\blpg\b/.test(normalized)) result.push("LPG");
  return [...new Set(result)];
}

function generationYears(data: ModelPageData, generation: string) {
  const item = data.generations.items.find((candidate) => candidate.code === generation);
  return item?.years || "Not listed";
}

export function buildModelFittedEngineData(data: ModelPageData): ModelEngineCompatibilityData | undefined {
  const routeKey = `${data.brandSlug}/${data.slug}`;
  const routeMetadata = familyMetadata[routeKey] ?? {};
  const sourceRows = data.engineTable.rows.filter((row) => {
    const variant = String(row.variant ?? "").trim();
    const years = String(row.years ?? "").trim();
    return Boolean(variant) && !badEngineRows.test(variant) && !badEngineRows.test(years);
  });
  if (!sourceRows.length) {
    const candidates = Object.entries(routeMetadata);
    if (!candidates.length) return undefined;
    // Keep guide-only families visibly provisional and leave unverified fields empty.
    return {
      heading: `Every Engine Fitted to the ${data.hero.brand} ${data.hero.model}`,
      intro: "The supplied guide lists these candidate engine families. Application years and outputs are not listed; confirm exact fitment with your supplier.",
      notes: "These candidate families do not confirm that every engine fits every model year or variant. Have your supplier verify the exact vehicle application.",
      engineFamilyStatLabel: "Candidate Families",
      generations: [{ id: "unassigned", label: "Applications not verified", years: "Not listed" }],
      rows: candidates.map(([code, metadata]) => {
        const hubHref = localHubHref(metadata.href) ?? hubHrefForCode(code);
        return {
          code,
          hubHref,
          hubStatus: hubHref ? "existing-record" as const : "pending" as const,
          applications: [{
            generation: "unassigned",
            start: null,
            end: null,
            current: false,
            litres: metadata.litres ?? [],
            psMin: null,
            psMax: null,
            fuels: normalizeFuel(metadata.fuel),
            badges: "Application details not listed",
          }],
        };
      }),
    };
  }

  const generationLabels = new Map<string, { id: string; label: string; years: string }>();
  for (const label of data.engineTable.generations) {
    if (!label || /^all generations$/i.test(label)) continue;
    generationLabels.set(label, { id: label, label, years: generationYears(data, label) });
  }

  const familyMap = new Map<string, ModelEngineFamily>();
  let hasUnidentifiedCode = false;

  for (const row of sourceRows) {
    const variant = String(row.variant ?? "").trim();
    const sourceCode = String(row.code ?? "").trim();
    const knownCode = Boolean(sourceCode) && !/^(?:n\/?a|unknown|not listed)$/i.test(sourceCode);
    const code = knownCode ? sourceCode : variant;
    const generation = String(row.gen ?? "").trim();
    const generationId = generation && !/^all generations$/i.test(generation) ? generation : "unassigned";
    if (generationId !== "unassigned" && !generationLabels.has(generationId)) {
      generationLabels.set(generationId, { id: generationId, label: generationId, years: generationYears(data, generationId) });
    }
    if (generationId === "unassigned" && !generationLabels.has(generationId)) {
      generationLabels.set(generationId, { id: generationId, label: "Generation not specified", years: "Not listed" });
    }
    if (!knownCode) hasUnidentifiedCode = true;

    const familyKey = knownCode ? `code:${code}` : `variant:${generationId}:${variant}`;
    const metadata = knownCode ? routeMetadata[code] : undefined;
    const hubHref = localHubHref(row.href) ?? localHubHref(metadata?.href) ?? hubHrefForCode(code);
    const family: ModelEngineFamily = familyMap.get(familyKey) ?? {
      id: familyKey,
      code,
      hubHref,
      hubStatus: hubHref ? "existing-record" as const : "pending" as const,
      applications: [],
    };
    const years = parseYears(row.years);
    const output = parseOutput(row.output);
    const currentFuel = normalizeFuel(row.fuel);
    const variantFuel = currentFuel.length ? currentFuel : normalizeFuel(variant);
    const fuel = variantFuel.length ? variantFuel : normalizeFuel(metadata?.fuel);
    family.applications.push({
      generation: generationId,
      ...years,
      litres: parseLitres(variant, metadata?.litres),
      ...output,
      fuels: fuel,
      badges: variant || code,
    } satisfies ModelEngineApplication);
    if (!family.hubHref) {
      const href = localHubHref(row.href) ?? localHubHref(metadata?.href) ?? hubHrefForCode(code);
      if (href) {
        family.hubHref = href;
        family.hubStatus = "existing-record";
      }
    }
    familyMap.set(familyKey, family);
  }

  const families = [...familyMap.values()];
  const subject = `${data.hero.brand} ${data.hero.model}`;
  return {
    heading: `Every Engine Fitted to the ${subject}`,
    intro: data.engineTable.subtitle || "Compare the recorded engine families, available sizes, fuel types, application years and outputs. Confirm your exact vehicle specification with the supplier.",
    notes: "Application years refer to this vehicle model’s engine applications, not worldwide engine production. Outputs are shown in PS when listed and exclude combined hybrid output. Confirm the exact engine specification and included components with your supplier.",
    ...(hasUnidentifiedCode ? { engineCodeLabel: "Code / variant", engineFamilyStatLabel: "Engine Records" } : {}),
    generations: [...generationLabels.values()],
    rows: families,
  };
}
