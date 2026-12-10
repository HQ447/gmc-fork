import fs from "fs";
import path from "path";
import brandPage from "@/data/brandPage.json";
import hubPage from "@/data/hubPage.json";
import listingPage from "@/data/listingPage.json";
import modelPage from "@/data/modelPage.json";
import { listingFoldersForEngine } from "@/lib/links";
import { engineHubHref } from "@/lib/engineRoutes";

export type ListingReference = {
  engineSlug: string;
  applicationSlug: string;
  href: string;
  brandName?: string;
  engineCode: string;
  condition: string;
  title: string;
  fitments: string[];
};

export type ModelReference = {
  brandSlug: string;
  modelSlug: string;
  href: string;
  name: string;
  brandName: string;
};

const LISTINGS_DIR = path.join(process.cwd(), "src", "data", "listings");
const compact = (value: unknown) => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const keyOf = (engine: string, application: string) => `${engine}/${application}`;

let listingCache: ListingReference[] | undefined;
let modelCache: ModelReference[] | undefined;
let modelListingCache: Map<string, ListingReference[]> | undefined;

function readListings(): ListingReference[] {
  if (listingCache) return listingCache;
  const out: ListingReference[] = [];
  const seen = new Set<string>();

  try {
    for (const engineSlug of fs.readdirSync(LISTINGS_DIR)) {
      const folder = path.join(LISTINGS_DIR, engineSlug);
      let files: string[];
      try {
        files = fs.readdirSync(folder).filter((file) => file.endsWith(".json")).sort();
      } catch {
        continue;
      }
      for (const file of files) {
        const applicationSlug = file.slice(0, -5);
        const key = keyOf(engineSlug, applicationSlug);
        if (seen.has(key)) continue;
        try {
          const data = JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
          const fitments = Array.isArray(data.fits?.list) ? data.fits.list.filter((x: unknown) => typeof x === "string") : [];
          out.push({
            engineSlug,
            applicationSlug,
            href: `/engines/${engineSlug}/${applicationSlug}`,
            brandName: String(data.brandName ?? "").trim() || undefined,
            engineCode: String(data.engineCode ?? engineSlug).toUpperCase(),
            condition: String(data.condition ?? "used"),
            title: String(data.hero?.title ?? fitments[0] ?? applicationSlug),
            fitments,
          });
          seen.add(key);
        } catch {
          // An unreadable source file must not create a link to a broken page.
        }
      }
    }
  } catch {
    // Keep hand-built listing records below available even when the export is absent.
  }

  for (const data of Object.values(listingPage) as any[]) {
    const key = keyOf(data.engineSlug, data.applicationSlug);
    if (seen.has(key)) continue;
    const fitments = Array.isArray(data.compatible?.list) ? data.compatible.list : [];
    out.push({
      engineSlug: data.engineSlug,
      applicationSlug: data.applicationSlug,
      href: `/engines/${data.engineSlug}/${data.applicationSlug}`,
      brandName: String(data.brandName ?? "").trim() || undefined,
      engineCode: String(data.hero?.specCards?.find((card: any) => /engine code/i.test(card.label))?.value ?? data.engineSlug).toUpperCase(),
      condition: "used",
      title: String(data.hero?.title ?? fitments[0] ?? data.applicationSlug),
      fitments,
    });
    seen.add(key);
  }

  listingCache = out.sort((a, b) => a.engineCode.localeCompare(b.engineCode) || a.title.localeCompare(b.title) || a.condition.localeCompare(b.condition));
  return listingCache;
}

function modelReferences(): ModelReference[] {
  if (modelCache) return modelCache;
  modelCache = Object.values(modelPage as Record<string, any>).map((model) => ({
    brandSlug: model.brandSlug,
    modelSlug: model.slug,
    href: `/${model.brandSlug}/${model.slug}`,
    name: String(model.hero?.model ?? model.slug),
    brandName: String((brandPage as any)[model.brandSlug]?.hero?.brand ?? model.brandSlug),
  }));
  return modelCache;
}

function brandAliases(brandSlug: string, brandName: string): string[] {
  const base = brandSlug.replace(/-engines$/, "");
  const aliases = [base, compact(brandName), compact(base).replace(/-/g, "")];
  if (brandSlug === "mercedes-benz-engines") aliases.push("mercedes", "mercedes-benz", "mercedesbenz");
  if (brandSlug === "land-rover-engines") aliases.push("land-rover", "landrover");
  if (brandSlug === "volkswagen-engines") aliases.push("volkswagen", "vw");
  return [...new Set(aliases.map(compact).filter(Boolean))];
}

function modelAliases(model: ModelReference): string[] {
  const aliases = [model.modelSlug, model.name];
  const known: Record<string, string[]> = {
    "range-rover-evoque": ["evoque"],
    "range-rover-velar": ["velar"],
    "m-class": ["ml", "gle"],
    "slk-slc": ["slk", "slc"],
  };
  aliases.push(...(known[model.modelSlug] ?? []));
  return [...new Set(aliases.map(compact).filter(Boolean))];
}

let heroBulletModelPrefixes: { model: ModelReference; pattern: RegExp; sortLength: number }[] | undefined;

function heroBulletPrefixPattern(prefix: string): RegExp {
  const tokens = compact(prefix).split("-").filter(Boolean);
  const flexibleSeparators = "[\\s\\-‐‑‒–—]*";
  const words = tokens.join(flexibleSeparators);
  return new RegExp(`^(${words})(?=$|[^a-z0-9])`, "i");
}

/** Match the vehicle-name prefix in a hub hero bullet, adding a route only when one exists. */
export function modelLinkForHeroBullet(label: string): { text: string; href?: string } | undefined {
  if (!heroBulletModelPrefixes) {
    heroBulletModelPrefixes = modelReferences()
      .flatMap((model) => {
        const brands = [model.brandName];
        if (model.brandSlug === "volkswagen-engines") brands.push("VW");
        if (model.brandSlug === "mercedes-benz-engines") brands.push("Mercedes");
        const prefixes = brands.flatMap((brand) => modelAliases(model).map((alias) => `${brand} ${alias}`));
        return [...new Set(prefixes.map((prefix) => compact(prefix)))].map((prefix) => ({
          model,
          pattern: heroBulletPrefixPattern(prefix),
          sortLength: prefix.length,
        }));
      })
      .sort((a, b) => b.sortLength - a.sortLength);
  }

  for (const { model, pattern } of heroBulletModelPrefixes) {
    const matched = label.match(pattern)?.[1];
    if (matched) return { text: matched, href: model.href };
  }

  // Keep unmatched model names eligible for accent styling without inventing a
  // destination. When a model route is absent, use the longest known make and
  // stop its vehicle name at the first engine-size/specification marker.
  const makes = [...new Set(Object.values(brandPage as Record<string, any>)
    .map((brand) => String(brand.hero?.brand ?? ""))
    .filter(Boolean))]
    .sort((a, b) => b.length - a.length);
  makes.push("VW");

  const fallbackMake = makes.find((make) => {
    const matchedMake = label.slice(0, make.length);
    const boundary = label[make.length];
    return matchedMake.toLowerCase() === make.toLowerCase() && (!boundary || /\s/.test(boundary));
  }) ?? label.match(/^\S+/)?.[0];
  if (!fallbackMake) return undefined;

  const remainder = label.slice(fallbackMake.length).trimStart();
  const specStart = remainder.search(/\s+\d+(?:\.\d+)?(?:\s|$)|\s*[([]/);
  const vehicleName = (specStart > 0 ? remainder.slice(0, specStart) : remainder.split(/\s+/)[0]).trim();
  if (vehicleName) return { text: label.slice(0, label.length - remainder.length + vehicleName.length) };

  return undefined;
}

function phraseInText(text: string, phrase: string): boolean {
  if (!phrase) return false;
  return (`-${compact(text)}-`).includes(`-${phrase}-`);
}

function matchedModelsForListing(listing: ListingReference): ModelReference[] {
  const route = compact(listing.applicationSlug);
  const candidates = modelReferences().filter((model) => {
    const makes = brandAliases(model.brandSlug, model.brandName);
    const names = modelAliases(model);
    // Listing route slugs identify vehicle make/model, including records with a
    // leading recon/used marker or a chassis-specific suffix.
    const routeMatch = makes.some((make) => names.some((name) => phraseInText(route, `${make}-${name}`)));
    if (routeMatch) return true;

    // Cross-brand source prefixes need explicit make + model evidence in one
    // fitment string; the engine-folder name is never used as vehicle evidence.
    return listing.fitments.some((fitment) => {
      const text = compact(fitment);
      return makes.some((make) => phraseInText(text, make)) && names.some((name) => phraseInText(text, name));
    });
  });
  // Avoid assigning Range Rover Evoque/Sport/Velar listings to the broader
  // Range Rover page simply because its name is a prefix of those models.
  return candidates.filter((candidate) => {
    const aliases = modelAliases(candidate);
    return !candidates.some((other) => {
      if (other.brandSlug !== candidate.brandSlug || other.href === candidate.href) return false;
      return aliases.some((shortName) => modelAliases(other).some((longName) => longName.length > shortName.length && longName.includes(shortName)));
    });
  });
}

export function getListingsForEngine(engineSlug: string): ListingReference[] {
  const folders = new Set(listingFoldersForEngine(engineSlug));
  return readListings().filter((listing) => folders.has(listing.engineSlug));
}

function listingsByModel(): Map<string, ListingReference[]> {
  if (modelListingCache) return modelListingCache;
  const out = new Map<string, ListingReference[]>();
  for (const model of modelReferences()) out.set(model.href, []);
  for (const listing of readListings()) {
    for (const model of matchedModelsForListing(listing)) out.get(model.href)?.push(listing);
  }
  modelListingCache = out;
  return out;
}

export function getListingsForModel(brandSlug: string, modelSlug: string): ListingReference[] {
  const model = modelReferences().find((item) => item.brandSlug === brandSlug && item.modelSlug === modelSlug);
  return model ? listingsByModel().get(model.href) ?? [] : [];
}

type ModelEngineRow = { gen: string; variant: string; code: string; href: string };
export type ModelEngineRowLinks = { variantHref?: string; codeHref?: string; engineHref?: string };

/** Add exact model listing targets to rows in the model's fitted-engine table. */
export function withModelEngineRowLinks<T extends ModelEngineRow>(rows: T[], listings: ListingReference[]): (T & ModelEngineRowLinks)[] {
  const codeKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const hasPhrase = (text: string, phrase: string) => {
    const haystack = `-${compact(text)}-`;
    const needle = compact(phrase);
    return Boolean(needle) && haystack.includes(`-${needle}-`);
  };

  return rows.map((row) => {
    if ((row as T & { suppressEngineLink?: boolean }).suppressEngineLink) {
      return { ...row, variantHref: undefined, codeHref: undefined, engineHref: undefined };
    }
    const requestedCodes = row.code.split(/[,&/]+/).map(codeKey).filter(Boolean);
    const codeListings = listings.filter((listing) => {
      const listingCodes = [listing.engineCode, ...(listing.engineSlug.match(/[a-z]+\d+[a-z0-9]*/gi) ?? [])].map(codeKey);
      return requestedCodes.some((code) => listingCodes.includes(code));
    });
    const variants = row.variant.split(/\s*(?:\/|&|\bor\b)\s*/i).map((part) => part.trim()).filter(Boolean);
    const exactListings = codeListings
      .map((listing) => {
        const searchText = [listing.applicationSlug, listing.title, ...listing.fitments].join(" ");
        const variantMatch = variants.some((variant) => hasPhrase(searchText, variant));
        return { listing, variantMatch, generationMatch: hasPhrase(searchText, row.gen) };
      })
      .filter((match) => match.variantMatch)
      .sort((a, b) => Number(b.generationMatch) - Number(a.generationMatch));

    const rowHref = row.href;
    const isHub = /^\/engines\/[^/]+\/?$/.test(rowHref);
    const isListing = /^\/engines\/[^/]+\/[^/]+\/?$/.test(rowHref);
    const engineHref = isHub ? rowHref : (isListing ? rowHref : codeListings[0]?.href || rowHref || undefined);
    const variantHref = exactListings[0]?.listing.href || (isListing ? rowHref : engineHref);

    return { ...row, variantHref, codeHref: engineHref, engineHref };
  });
}

export function getModelForListing(engineSlug: string, applicationSlug: string): ModelReference | undefined {
  const listing = readListings().find((item) => item.engineSlug === engineSlug && item.applicationSlug === applicationSlug);
  if (!listing) return undefined;
  const matches = [...listingsByModel().entries()].filter(([, items]) => items.some((item) => item.engineSlug === engineSlug && item.applicationSlug === applicationSlug));
  return matches.length === 1 ? modelReferences().find((model) => model.href === matches[0][0]) : undefined;
}

export function modelLinksForCompatibility(brandName: string, modelName: string): ModelReference[] {
  const brand = compact(brandName);
  const rowParts = modelName.split(/[&/]/).map(compact).filter(Boolean);
  const candidates = modelReferences().filter((model) => {
    const modelBrand = compact(String((brandPage as any)[model.brandSlug]?.hero?.brand ?? model.brandSlug));
    if (modelBrand !== brand && !(brand === "mercedes" && modelBrand === "mercedes-benz") && !(brand === "vw" && modelBrand === "volkswagen")) return false;
    const aliases = modelAliases(model);
    return rowParts.some((part) => aliases.some((alias) => part === alias));
  });
  return candidates.filter((model, index) => candidates.findIndex((item) => item.href === model.href) === index);
}

/** Resolve a hub model row using its associated listing when the hub's make is insufficient. */
export function modelLinksForHubCompatibility(brandName: string, modelName: string, rowHref?: string): ModelReference[] {
  const directMatches = modelLinksForCompatibility(brandName, modelName);
  if (directMatches.length) return directMatches;

  const listingRoute = rowHref?.match(/^\/engines\/([^/]+)\/([^/]+)\/?$/);
  if (!listingRoute) return [];

  const listingModel = getModelForListing(listingRoute[1], listingRoute[2]);
  if (!listingModel) return [];
  const rowParts = modelName.split(/[&/]/).map(compact).filter(Boolean);
  return modelAliases(listingModel).some((alias) => rowParts.includes(alias)) ? [listingModel] : [];
}

export function listingForChassis(listings: ListingReference[], chassis: string): ListingReference | undefined {
  const token = compact(chassis);
  if (!token) return undefined;
  return listings
    .filter((listing) => phraseInText(listing.applicationSlug, token) || listing.fitments.some((fitment) => phraseInText(fitment, token)))
    .sort((a, b) => Number(/recon/i.test(a.condition)) - Number(/recon/i.test(b.condition)) || a.applicationSlug.length - b.applicationSlug.length || a.applicationSlug.localeCompare(b.applicationSlug))[0];
}

export function brandHubs(brandSlug: string): { code: string; spec: string; href: string; image?: string }[] {
  const brand = compact(String((brandPage as any)[brandSlug]?.hero?.brand ?? brandSlug));
  const out: { code: string; spec: string; href: string; image?: string }[] = [];
  for (const [slug, hub] of Object.entries(hubPage as Record<string, any>)) {
    const hubBrand = compact(String(hub.hero?.brand ?? ""));
    const sameBrand = brand === hubBrand || (brand === "mercedesbenz" && hubBrand === "mercedes") || (brand === "volkswagen" && hubBrand === "vw");
    if (!sameBrand) continue;
    const specs = (hub.hero?.quickSpecs ?? []).map((item: any) => `${item.value} ${item.label.toLowerCase()}`);
    out.push({ code: String(slug).toUpperCase(), spec: specs.join(" · ") || "Engine family · view compatible applications", href: engineHubHref(slug), image: hub.hero?.heroImage });
  }
  return out;
}
