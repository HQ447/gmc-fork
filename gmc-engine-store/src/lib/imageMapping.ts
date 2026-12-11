import fs from "fs";
import path from "path";
import { createHash } from "crypto";

/**
 * The public image collection is deliberately resolved on the server. Browsers
 * cannot enumerate /public, so all filename matching happens here and only the
 * final public URL is passed to client components.
 */

const PUBLIC_DIR = path.join(process.cwd(), "public");
const MODEL_FALLBACK = "/images/models/Modelpage_car.png";
const ENGINE_FALLBACK = "/images/listings/engine.png";
const MODEL_BODY_GROUPS: Array<[RegExp, string, string[]]> = [
  [/\b(?:saloon|sedan)\b/i, "saloon", ["saloon", "sedan"]],
  [/\b(?:hatchback|hatch)\b/i, "hatchback", ["hatchback", "hatch"]],
  [/\bestate\b/i, "estate", ["estate", "wagon"]],
  [/\bcoupe\b/i, "coupe", ["coupe"]],
  [/\b(?:convertible|cabriolet|roadster)\b/i, "convertible", ["convertible", "cabriolet", "roadster"]],
  [/\b(?:mpv|minivan)\b/i, "mpv", ["mpv", "minivan"]],
  [/\b(?:suv|crossover)\b/i, "suv", ["suv", "crossover"]],
  [/\b(?:pickup|pick-up|truck)\b/i, "pickup", ["pickup", "pick up", "truck"]],
  [/\bvan\b/i, "van", ["van"]],
];

type Asset = { url: string; name: string; normalized: string; compact: string };

const ASSET_CACHE = new Map<string, Asset[]>();
const MODEL_RESULT_CACHE = new Map<string, string>();
const MODEL_VARIANTS_CACHE = new Map<string, string[]>();
const LISTING_VARIANTS_CACHE = new Map<string, string[]>();
const ENGINE_RESULT_CACHE = new Map<string, string>();
const MODEL_ASSET_VERSION_CACHE = new Map<string, string>();

const MODEL_FOLDER_BY_BRAND: Record<string, string> = {
  audi: "Audi",
  bmw: "bmw split",
  citroen: "Citreon",
  hyundai: "Hyundai",
  jaguar: "Jaguar",
  "land-rover": "LandRover-RangeRover",
  landrover: "LandRover-RangeRover",
  mercedes: "Mercedes",
  "mercedes-benz": "Mercedes",
  mini: "Mini",
  nissan: "Nissan",
  peugeot: "Peugeot",
  renault: "Renault",
  seat: "Seat",
  suzuki: "Suzuki",
  toyota: "Toyota",
  vauxhall: "Vauxhall",
  volkswagen: "Volkswagen",
  vw: "Volkswagen",
  volvo: "Volvo",
  fiat: "Fiat",
  ford: "Ford",
  kia: "Kia",
  mazda: "Mazda",
  skoda: "Skoda",
  honda: "Honda",
  mg: "MG",
  mitsubishi: "Mitsubishi",
};

/** Explicit representative choices. The resolver still verifies that the
 * chosen model exists in the correct brand folder before returning it. */
const BRAND_REPRESENTATIVES: Record<string, string[]> = {
  "mercedes-benz-engines": ["c-class", "e-class", "a-class"],
  "bmw-engines": ["3-series", "5-series", "x5"],
  "audi-engines": ["a4", "a3", "q5"],
  "citroen-engines": ["c3", "c4", "c1"],
  "hyundai-engines": ["i30", "tucson", "kona"],
  "jaguar-engines": ["xf", "f-pace", "xe"],
  "land-rover-engines": ["range-rover", "discovery", "defender"],
  "mini-engines": ["countryman", "hatch", "clubman"],
  "nissan-engines": ["qashqai", "x-trail", "juke"],
  "peugeot-engines": ["3008", "308", "208"],
  "renault-engines": ["clio", "megane", "captur"],
  "seat-engines": ["leon", "ibiza", "ateca"],
  "suzuki-engines": ["swift", "vitara", "jimny"],
  "toyota-engines": ["rav4", "corolla", "yaris"],
  "vauxhall-engines": ["astra", "corsa", "mokka"],
  "volkswagen-engines": ["golf", "passat", "tiguan"],
  "volvo-engines": ["xc60", "xc90", "s60"],
  "fiat-engines": ["500", "panda", "tipo"],
  "ford-engines": ["fiesta", "focus", "kuga"],
  "kia-engines": ["sportage", "ceed", "niro"],
  "mazda-engines": ["cx-30", "mazda3", "mx-5"],
  "skoda-engines": ["octavia", "fabia", "kodiaq"],
  // Honda's old representative image was visually dated; CR-V has current
  // 2024 assets and is a better brand-level representative.
  "honda-engines": ["cr-v", "civic", "accord"],
  "mg-engines": ["mg3", "zs", "hs"],
  "mitsubishi-engines": ["outlander", "asx", "l200"],
};

/** A few slugs do not use the same wording as the asset filenames. */
const MODEL_ALIASES: Record<string, string[]> = {
  "1-series": ["1 series"],
  "2-series": ["2 series"],
  "3-series": ["3 series"],
  "4-series": ["4 series"],
  "5-series": ["5 series"],
  "6-series": ["6 series"],
  "7-series": ["7 series"],
  "8-series": ["8 series"],
  "z-series": ["z4", "z series"],
  "c4-cactus": ["c4 cactus"],
  "c5-aircross": ["c5 aircross"],
  "c3-aircross": ["c3 aircross"],
  "c3-picasso": ["c3 picasso"],
  "discovery-sport": ["discovery sport"],
  "freelander-1": ["freelander 1", "freelander"],
  "freelander-2": ["freelander 2", "freelander"],
  "range-rover-evoque": ["evoque"],
  "range-rover-sport": ["range rover sport"],
  "range-rover-velar": ["velar"],
  "slk-slc": ["slk", "slc"],
  "amg-gt": ["amg gt"],
  "santa-fe": ["santa fe"],
  "land-cruiser": ["land cruiser"],
  "id-range": ["id 4", "id 7", "id range"],
  "t-roc": ["t roc"],
  "c-hr": ["c hr", "c-hr"],
  "s-cross": ["s cross"],
  "370z": ["370 z", "370z"],
};

const ENGINE_OVERRIDES: Record<string, string[]> = {
  om651: ["/images/engines/hero-real-om651.webp", "/images/listings/engines/mercedes-om651-engine.webp"],
  om642: ["/images/engines/hero-real-om642.webp", "/images/engines/mercedes-om642-diesel-engine.webp"],
  om646: ["/images/engines/hero-real-om646.webp"],
  om654: ["/images/listings/engines/mercedes-om654-engine.webp"],
  m274: ["/images/engines/hero-real-m274.webp", "/images/listings/engines/mercedes-m274-engine-hero.webp"],
  m272: ["/images/listings/engines/mercedes-m272-engine-hero.webp"],
  m276: ["/images/listings/engines/mercedes-m276-engine-hero.webp"],
  m57: ["/images/engines/hero-real-m57.webp", "/images/listings/engines/bmw-m57-engine-hero.webp"],
  n47: ["/images/engines/hero-real-n47d20.webp", "/images/listings/engines/bmw-n47-engine-hero.webp"],
  b38: ["/images/listings/engines/bmw-b38-engine-hero.webp"],
  b47: ["/images/listings/engines/bmw-b47-engine-hero.webp"],
  b48: ["/images/listings/engines/bmw-b48-engine-hero.webp"],
  b57: ["/images/listings/engines/bmw-b57-engine-hero.webp"],
  b58: ["/images/listings/engines/bmw-b58-engine-hero.webp"],
  k9k: ["/images/engines/hero-real-k9k.webp", "/images/listings/engines/renault-k9k-dci-diesel-engine-hero.webp"],
  aj126: ["/images/engines/hero-real-aj126.webp", "/images/listings/engines/land-rover-jlr-aj126-engine-hero.webp"],
  aj133: ["/images/listings/engines/land-rover-jlr-aj133-engine-hero.webp"],
  "306dt": ["/images/engines/hero-real-306dt.webp"],
};

function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function compact(value: string): string {
  return normalize(value).replace(/[^a-z0-9]/g, "");
}

function pageBrandKey(brand: string): string {
  return normalize(brand.replace(/-engines$/, "")).replace(/ /g, "-");
}

function publicUrl(file: string): string {
  return `/${path.relative(PUBLIC_DIR, file).replace(/\\/g, "/")}`;
}

function modelAssetVersion(url: string): string {
  const cached = MODEL_ASSET_VERSION_CACHE.get(url);
  if (cached) return cached;

  try {
    const relativePath = url.replace(/^\/+/, "");
    const source = fs.readFileSync(path.join(PUBLIC_DIR, relativePath));
    const version = createHash("sha1").update(source).digest("hex").slice(0, 12);
    MODEL_ASSET_VERSION_CACHE.set(url, version);
    return version;
  } catch {
    // A missing asset will still be handled by the cutout route's fallback.
    return "missing";
  }
}

const VEHICLE_IMAGE_COLORS = [
  "british racing green", "green hell magno", "designo mocha black metallic", "designo diamond white",
  "solarbeam yellow", "spectral blue", "vapour grey", "selenite grey", "graphite grey", "emerald fire",
  "cavansite blue", "brilliant silver", "iridium silver", "moonlight silver", "hyacinth red", "jupiter red",
  "firenze red", "polar white", "arctic white", "brilliant blue", "deep blue", "zircon", "titanium", "radiance",
  "black", "white", "silver", "grey", "gray", "blue", "red", "green", "yellow", "bronze", "brown", "orange",
];

function vehicleImageColor(url: string): string | undefined {
  const filename = normalize(path.basename(url));
  return VEHICLE_IMAGE_COLORS.find((color) => filename.includes(color));
}

export function modelCutoutUrl(url: string, variant?: "hero"): string {
  const params = new URLSearchParams({ src: url, v: modelAssetVersion(url) });
  if (variant) params.set("variant", variant);
  return `/api/images/cutout?${params.toString()}`;
}

function readAssets(directory: string): Asset[] {
  const cached = ASSET_CACHE.get(directory);
  if (cached) return cached;
  try {
    const assets: Asset[] = [];
    const visit = (current: string) => {
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const file = path.join(current, entry.name);
        if (entry.name === ".DS_Store") continue;
        if (entry.isDirectory()) {
          visit(file);
          continue;
        }
        if (!entry.isFile()) continue;
        const n = normalize(entry.name);
        assets.push({ url: publicUrl(file), name: entry.name, normalized: n, compact: compact(entry.name) });
      }
    };
    visit(directory);
    ASSET_CACHE.set(directory, assets);
    return assets;
  } catch {
    ASSET_CACHE.set(directory, []);
    return [];
  }
}

function exists(url: string): boolean {
  return fs.existsSync(path.join(PUBLIC_DIR, url.replace(/^\//, "")));
}

function modelFolder(brand: string): string | undefined {
  const key = pageBrandKey(brand);
  return MODEL_FOLDER_BY_BRAND[key] ?? MODEL_FOLDER_BY_BRAND[key.replace(/-/g, "")];
}

function modelSearchTerms(modelSlug: string, modelName?: string): string[] {
  const key = normalize(modelSlug).replace(/ /g, "-");
  return [...new Set([modelSlug, modelName ?? "", key.replace(/-/g, " "), ...(MODEL_ALIASES[key] ?? [])].filter(Boolean).map(normalize))];
}

function containsAssetToken(asset: string, token: string): boolean {
  return ` ${asset} `.includes(` ${token} `);
}

function matchesModelTerm(asset: string, term: string): boolean {
  // Numeric model names need token boundaries: “CX-3” must not match “CX-30”,
  // and “Mazda 6” must not match the older “Mazda 626”.
  return /\d/.test(term) ? containsAssetToken(asset, term) : asset.includes(term);
}

function viewScore(asset: Asset): number {
  if (asset.normalized.includes("45 angle front view")) return 40;
  if (asset.normalized.includes("front view")) return 30;
  if (asset.normalized.includes("flat side view")) return 20;
  if (asset.normalized.includes("back view")) return 10;
  return 0;
}

function formatScore(asset: Asset): number {
  // Transparent replacements are written as lossless PNGs. Prefer them while
  // an old WEBP is still present during the replacement pass.
  return path.extname(asset.name).toLowerCase() === ".png" ? 2 : 1;
}

function latestYear(asset: Asset): number {
  const years = asset.name.match(/(?:19|20)\d{2}/g)?.map(Number) ?? [];
  return Math.max(0, ...years);
}

function findModelAsset(brand: string, modelSlug: string, modelName?: string, preferLatest = false): string | undefined {
  const cacheKey = `${pageBrandKey(brand)}|${modelSlug}|${modelName ?? ""}|${preferLatest ? "latest" : "stable"}`;
  const cached = MODEL_RESULT_CACHE.get(cacheKey);
  if (cached) return cached === MODEL_FALLBACK ? undefined : cached;
  const folder = modelFolder(brand);
  if (!folder) {
    MODEL_RESULT_CACHE.set(cacheKey, MODEL_FALLBACK);
    return undefined;
  }
  const files = readAssets(path.join(PUBLIC_DIR, "images", "models", folder)).filter((asset) =>
    /(?:45 angle front view|front view|flat side view|back view)/.test(asset.normalized),
  );
  const terms = modelSearchTerms(modelSlug, modelName);
  const candidates = files
    .map((asset) => {
      let matchScore = 0;
      for (const term of terms) {
        if (matchesModelTerm(asset.normalized, term)) matchScore = Math.max(matchScore, 200 + term.length * 3);
        const tokens = term.split(" ").filter((token) => token.length > 1);
        if (tokens.length > 1 && tokens.every((token) => asset.normalized.includes(token))) matchScore = Math.max(matchScore, 120 + tokens.length * 4);
      }
      return {
        asset,
        matchScore,
        viewScore: viewScore(asset),
        formatScore: formatScore(asset),
        year: latestYear(asset),
        duplicate: asset.name.includes("(1)") ? 1 : 0,
      };
    })
    .filter((item) => item.matchScore > 0)
    .sort(
      (a, b) =>
        b.matchScore - a.matchScore ||
        (preferLatest ? b.year - a.year : 0) ||
        b.viewScore - a.viewScore ||
        b.formatScore - a.formatScore ||
        a.duplicate - b.duplicate ||
        a.asset.url.localeCompare(b.asset.url),
    );
  const result = candidates[0]?.asset.url;
  MODEL_RESULT_CACHE.set(cacheKey, result ?? MODEL_FALLBACK);
  return result;
}

/** Match a model against eligible image files and return distinct variations. */
function selectModelAssetVariants(files: Asset[], modelSlug: string, modelName?: string, context = ""): string[] {
  const body = MODEL_BODY_GROUPS.find(([pattern]) => pattern.test(context));
  const terms = modelSearchTerms(modelSlug, modelName);
  let candidates = files.map((asset) => {
    let matchScore = 0;
    for (const term of terms) {
      const tokens = term.split(" ").filter(Boolean);
      if (tokens.length === 1 && containsAssetToken(asset.normalized, tokens[0])) {
        matchScore = Math.max(matchScore, 200 + term.length * 3);
      }
      if (tokens.length > 1 && matchesModelTerm(asset.normalized, term)) matchScore = Math.max(matchScore, 200 + term.length * 3);
      if (tokens.length > 1 && tokens.every((token) => containsAssetToken(asset.normalized, token))) {
        matchScore = Math.max(matchScore, 120 + tokens.length * 4);
      }
    }
    return {
      asset,
      matchScore,
      viewScore: viewScore(asset),
      formatScore: formatScore(asset),
      year: latestYear(asset),
      duplicate: asset.name.includes("(1)") ? 1 : 0,
    };
  }).filter((item) => item.matchScore > 0);

  if (body) {
    const hasBodyLabels = candidates.some(({ asset }) => MODEL_BODY_GROUPS.some(([, , terms]) => terms.some((term) => asset.normalized.includes(term))));
    if (hasBodyLabels) candidates = candidates.filter(({ asset }) => body[2].some((term) => asset.normalized.includes(term)));
  } else {
    // When an application label does not state a body style, keep the image
    // pool consistent by preferring the most common body type for this model.
    const bodyCounts = new Map<string, number>();
    for (const { asset } of candidates) {
      const assetBody = MODEL_BODY_GROUPS.find(([, , terms]) => terms.some((term) => asset.normalized.includes(term)))?.[1];
      if (assetBody) bodyCounts.set(assetBody, (bodyCounts.get(assetBody) ?? 0) + 1);
    }
    const dominantBody = MODEL_BODY_GROUPS
      .map(([, key]) => key)
      .sort((a, b) => (bodyCounts.get(b) ?? 0) - (bodyCounts.get(a) ?? 0))
      .find((key) => bodyCounts.has(key));
    const bodyTerms = MODEL_BODY_GROUPS.find(([, key]) => key === dominantBody)?.[2];
    if (bodyTerms) candidates = candidates.filter(({ asset }) => bodyTerms.some((term) => asset.normalized.includes(term)));
  }

  candidates.sort((a, b) =>
    b.matchScore - a.matchScore ||
    b.viewScore - a.viewScore ||
    b.formatScore - a.formatScore ||
    a.duplicate - b.duplicate ||
    a.asset.url.localeCompare(b.asset.url),
  );
  const bestMatch = Math.max(0, ...candidates.map((item) => item.matchScore));
  candidates = candidates.filter((item) => item.matchScore === bestMatch);
  const bestView = Math.max(0, ...candidates.map((item) => item.viewScore));
  candidates = candidates.filter((item) => item.viewScore === bestView);

  const unique = new Map<string, string>();
  for (const { asset } of candidates) {
    const contentHash = modelAssetVersion(asset.url);
    if (!unique.has(contentHash)) unique.set(contentHash, asset.url);
  }
  const firstByColor = new Map<string, string>();
  const repeatedColors: string[] = [];
  const unlabelledColors: string[] = [];
  for (const url of unique.values()) {
    const color = vehicleImageColor(url);
    if (!color) unlabelledColors.push(url);
    else if (firstByColor.has(color)) repeatedColors.push(url);
    else firstByColor.set(color, url);
  }
  const result = [...firstByColor.values(), ...unlabelledColors, ...repeatedColors];
  return result;
}

/** All distinct, well-matched vehicle renders, preferring the same view and format. */
function findModelAssetVariants(brand: string, modelSlug: string, modelName?: string, context = ""): string[] {
  const body = MODEL_BODY_GROUPS.find(([pattern]) => pattern.test(context));
  const cacheKey = `${pageBrandKey(brand)}|${modelSlug}|${modelName ?? ""}|${body?.[1] ?? ""}`;
  const cached = MODEL_VARIANTS_CACHE.get(cacheKey);
  if (cached) return cached;
  const folder = modelFolder(brand);
  const files = folder
    ? readAssets(path.join(PUBLIC_DIR, "images", "models", folder)).filter((asset) =>
        /(?:45 angle front view|front view|flat side view|back view)/.test(asset.normalized),
      )
    : [];
  const result = selectModelAssetVariants(files, modelSlug, modelName, context);
  MODEL_VARIANTS_CACHE.set(cacheKey, result);
  return result;
}

/** Vehicle-specific listing photos are a fallback when the model gallery has
 * no asset for an exact model/chassis/body combination. Listing “-1” images
 * are vehicle photos; “-2” images are engine close-ups and are excluded. */
function findListingVehicleAssetVariants(brand: string, modelSlug: string, modelName?: string, context = ""): string[] {
  const body = MODEL_BODY_GROUPS.find(([pattern]) => pattern.test(context));
  const cacheKey = `${pageBrandKey(brand)}|${modelSlug}|${modelName ?? ""}|${body?.[1] ?? ""}`;
  const cached = LISTING_VARIANTS_CACHE.get(cacheKey);
  if (cached) return cached;
  const folder = modelFolder(brand);
  const files = folder
    ? readAssets(path.join(PUBLIC_DIR, "images", "listings", folder)).filter((asset) => /[-_]1\.(?:avif|jpe?g|png|webp)$/i.test(asset.name))
    : [];
  const result = selectModelAssetVariants(files, modelSlug, modelName, context);
  LISTING_VARIANTS_CACHE.set(cacheKey, result);
  return result;
}

export function modelImageFor(brand: string, modelSlug: string, modelName?: string, variant: "default" | "hero" = "default"): string {
  return modelCutoutUrl(
    findModelAsset(brand, modelSlug, modelName) ?? MODEL_FALLBACK,
    variant === "hero" ? "hero" : undefined,
  );
}

/** Resolve a vehicle image only when a matching project asset exists. */
export function modelImageIfAvailable(brand: string, modelSlug: string, modelName?: string, variant: "default" | "hero" = "default"): string | undefined {
  const image = findModelAsset(brand, modelSlug, modelName);
  return image ? modelCutoutUrl(image, variant === "hero" ? "hero" : undefined) : undefined;
}

/** Choose an existing vehicle photo using the identifying details returned by
 * a registration lookup, then use the shared transparent-background image
 * endpoint for display in the quote popup. */
export function registrationVehicleImage(
  brand: string,
  model: string,
  year: string,
  fuelType = "",
  colour = "",
): string | undefined {
  const folder = modelFolder(brand);
  if (!folder || !model.trim()) return undefined;

  const files = readAssets(path.join(PUBLIC_DIR, "images", "models", folder)).filter((asset) =>
    /(?:45 angle front view|front view)/.test(asset.normalized),
  );
  const terms = modelSearchTerms(model, model);
  const targetYear = Number.parseInt(year, 10);
  const normalizedColour = normalize(colour);
  const colourTerms = normalizedColour === "grey" || normalizedColour === "gray"
    ? ["grey", "gray"]
    : normalizedColour ? [normalizedColour] : [];
  const isHybrid = /hybrid|electric/i.test(fuelType);

  const candidates = files.map((asset) => {
    let modelScore = 0;
    for (const term of terms) {
      if (matchesModelTerm(asset.normalized, term)) modelScore = Math.max(modelScore, 200 + term.length * 3);
      const tokens = term.split(" ").filter((token) => token.length > 1);
      if (tokens.length > 1 && tokens.every((token) => containsAssetToken(asset.normalized, token))) {
        modelScore = Math.max(modelScore, 120 + tokens.length * 4);
      }
    }
    const years = asset.name.match(/(?:19|20)\d{2}/g)?.map(Number) ?? [];
    const yearDistance = targetYear > 0 && years.length ? Math.min(...years.map((item) => Math.abs(item - targetYear))) : 1000;
    const colourScore = colourTerms.some((term) => containsAssetToken(asset.normalized, term)) ? 30 : 0;
    const hybridScore = isHybrid && /\b(?:phev|hybrid|gx4h)\b/.test(asset.normalized) ? 25 : 0;
    const yearScore = yearDistance === 1000 ? 0 : Math.max(0, 100 - yearDistance * 10);
    return {
      asset,
      modelScore,
      score: yearScore + colourScore + hybridScore + viewScore(asset) / 4 + formatScore(asset),
    };
  }).filter((item) => item.modelScore > 0);

  candidates.sort((a, b) =>
    b.modelScore - a.modelScore ||
    b.score - a.score ||
    a.asset.url.localeCompare(b.asset.url),
  );
  const source = candidates[0]?.asset.url;
  if (!source) return undefined;

  // Use the existing edge-connected cutout endpoint so the studio-white
  // background is transparent on the popup's dark surface. Skip file hashing
  // here; image processing is requested by the browser after vehicle lookup.
  return `/api/images/cutout?${new URLSearchParams({ src: source }).toString()}`;
}

const MODEL_BRAND_ALIASES = Object.keys(MODEL_FOLDER_BY_BRAND).sort((a, b) => normalize(b).length - normalize(a).length);

function hubUnitBrand(defaultBrand: string, text: string): string {
  const normalizedText = ` ${normalize(text)} `;
  return MODEL_BRAND_ALIASES.find((alias) => normalizedText.includes(` ${normalize(alias)} `)) ?? defaultBrand;
}

function lastHubTitleSegment(value: string): string {
  return value.split(/\s+(?:—|–|-)\s+/).at(-1)?.trim() ?? value;
}

function hubUnitModelCandidates(unit: Record<string, unknown>): string[] {
  const title = String(unit.title ?? "").trim();
  const subtitle = String(unit.subtitle ?? "").trim();
  const id = String(unit.id ?? "").trim();
  const href = String(unit.href ?? unit.buyHref ?? "").split(/[?#]/)[0];
  const applicationSlug = href.split("/").filter(Boolean).at(-1) ?? "";
  const candidates: string[] = [];
  const seen = new Set<string>();

  const add = (value: string) => {
    const cleaned = value
      .replace(/^(?:fits?|for)\s+/i, "")
      .replace(/\s+/g, " ")
      .trim();
    const key = normalize(cleaned);
    if (cleaned && key && !seen.has(key)) {
      seen.add(key);
      candidates.push(cleaned);
    }
  };

  const addTextVariants = (value: string) => {
    if (!value) return;
    const segment = lastHubTitleSegment(value);
    add(value);
    if (segment !== value) add(segment);

    // When a generation is written in parentheses, try the model plus each
    // chassis code separately. This lets C-Class W204 and W205 resolve to
    // their own 45-degree vehicle assets instead of sharing one generic image.
    for (const subject of [...new Set([value, segment])]) {
      for (const match of subject.matchAll(/\(([^)]*)\)/g)) {
        const base = subject.slice(0, match.index).trim();
        const codes = match[1].match(/\b(?:[A-Z]{1,3}\s?\d{1,3}[A-Z]?|\d{1,2}[A-Z])\b/gi) ?? [];
        for (const code of codes) add(`${base} ${code}`);
        add(base);
      }

      // A combined card such as “GLK & GLC” can use either named model's
      // image; the same applies to alternatives separated by a slash.
      for (const part of subject.split(/[,;&/]+|\s+(?:and|or)\s+/i)) add(part);
    }
  };

  addTextVariants(title);
  addTextVariants(subtitle);
  addTextVariants(id);
  addTextVariants(applicationSlug);
  return candidates;
}

function hubUnitVehicleIdentityCandidates(unit: Record<string, unknown>): string[] {
  const title = String(unit.title ?? "");
  const subtitle = String(unit.subtitle ?? "");
  const id = String(unit.id ?? "");
  const applicationSlug = String(unit.href ?? unit.buyHref ?? "").split(/[?#]/)[0].split("/").filter(Boolean).at(-1) ?? "";
  const candidates: string[] = [];
  const seen = new Set<string>();
  const sourceText = [subtitle, title, id, applicationSlug].join(" ");
  const displacements = [...new Set([...sourceText.matchAll(/\b(\d{1,2})[./-](\d)\b/g)].map((match) => `${match[1]}.${match[2]}`))];
  const variantSuffixes = new Set<string>();
  if (/\bv6\b/i.test(sourceText)) variantSuffixes.add("v6");
  if (/\b(?:diesel|tdi|tdci|cdi|dci|hdi)\b/i.test(sourceText)) variantSuffixes.add("d");
  const add = (value: string) => {
    const cleaned = value.replace(/^(?:fits?|for)\s+/i, "").replace(/\s+/g, " ").trim();
    const key = normalize(cleaned);
    if (cleaned && key && !seen.has(key)) {
      seen.add(key);
      candidates.push(cleaned);
    }
  };

  // The fitment text often combines the actual car with engine codes and
  // years. Keep a paired model/chassis identity, but never fall back to a
  // bare model or chassis code that could select a different generation.
  for (const value of [subtitle, title, id, applicationSlug]) {
    for (const match of value.matchAll(/\b([a-z]{1,2}\s?\d{1,3}[a-z]?|\d{1,2}\s?[a-z]{1,2})\b/gi)) {
      const code = match[1].replace(/\s+/g, " ");
      if (/^(?:v\d|ea\s?\d{2,3}|om\s?\d{3}|m\s?\d{3}|n\s?\d{2,3}|b\s?\d{2}|aj\s?\d{3}|k9k)$/i.test(code)) continue;
      const before = value.slice(0, match.index).replace(/\([^)]*$/, " ").trim();
      const prefix = before.match(/[a-z0-9]+(?:[- ][a-z0-9]+){0,4}$/i)?.[0]?.replace(/^(?:fits?|for)\s+/i, "").trim();
      if (prefix && !/^(?:fits?|for)$/i.test(prefix)) add(`${prefix} ${code}`);
    }
  }
  for (const identity of [...candidates]) {
    for (const displacement of displacements) {
      add(`${identity} ${displacement}`);
      for (const suffix of variantSuffixes) add(`${identity} ${displacement} ${suffix}`);
    }
  }
  candidates.sort((a, b) => b.length - a.length);

  if (!candidates.length) {
    // Labels without a chassis code still expose useful model names in their
    // final title segment, such as “X-Type Petrol”. Strip non-identity details
    // while keeping named models like X-Type and 3-Series intact.
    for (const value of [title, subtitle]) {
      const segment = lastHubTitleSegment(value);
      const phrase = segment
        .replace(/\b(?:fits?|for)\s+/gi, " ")
        .replace(/\b(?:ea|om|aj|m|n|b)\s?-?\d{2,3}[a-z]?\b/gi, " ")
        .replace(/\b\d+(?:\.\d+)?\s*(?:tfsi|tsi|fsi|tdi|cdi|dci|hdi|tdci|v\d|ps|hp|bhp)\b/gi, " ")
        .replace(/\b\d{2,3}\s?(?:ps|hp|bhp)\b/gi, " ")
        .replace(/\b(?:petrol|diesel|gasoline|saloon|sedan|hatchback|hatch|estate|wagon|coupe|convertible|cabriolet|roadster|mpv|minivan|suv|crossover|pickup|truck|van)\b/gi, " ")
        .replace(/\b(?:19|20)\d{2}(?:\s*[-–]\s*(?:(?:19|20)\d{2}|present))?\b/gi, " ")
        .replace(/\([^)]*\)/g, " ")
        .replace(/\b\d+(?:\.\d+)?\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (phrase && (phrase.includes("-") || /\d/.test(phrase))) {
        for (const displacement of displacements) {
          for (const suffix of variantSuffixes) add(`${phrase} ${displacement} ${suffix}`);
          add(`${phrase} ${displacement}`);
        }
        add(phrase);
      }
    }
  }

  return candidates;
}

function hubUnitImageFamilyKey(brand: string, candidate: string, context: string, images: string[]): string {
  const normalized = normalize(candidate);
  const validChassisCodes = (value: string) => [...value.matchAll(/\b([a-z]{1,2}\s?\d{1,3}[a-z]?|\d{1,2}\s?[a-z]{1,2})\b/gi)]
    .map((match) => normalize(match[1]))
    .filter((code) => !/^(?:v\d|ea\d{2,3}|om\d{3}|m\d{3}|n\d{2,3}|b\d{2}|aj\d{3}|k9k|[ab]\d{3})$/.test(code));
  const candidateTokens = normalized.split(" ").filter(Boolean);
  const candidateChassis = validChassisCodes(normalized).at(-1);
  const imageNames = images.map((url) => normalize(path.basename(url))).join(" ");
  const chassis = candidateChassis ?? validChassisCodes(imageNames).at(-1) ?? "";
  const chassisIndex = chassis ? candidateTokens.lastIndexOf(chassis) : -1;
  const modelTokens = chassisIndex >= 0
    ? candidateTokens.slice(0, chassisIndex + 1)
    : candidateTokens.filter((token) =>
        token &&
        !/^\d+$/.test(token) &&
        !/^(?:v\d|d|tdi|tdci|cdi|dci|hdi)$/.test(token) &&
        !/^[ab]\d{3}$/.test(token),
      );
  const body = MODEL_BODY_GROUPS.find(([pattern]) => pattern.test(context))?.[1] ??
    images.map((url) => MODEL_BODY_GROUPS.find(([, , terms]) => terms.some((term) => normalize(path.basename(url)).includes(term)))?.[1]).find(Boolean) ?? "";
  return `${pageBrandKey(brand)}|${modelTokens.join(" ")}|${chassis}|${body}`;
}

function hubUnitModelImageOptions(unit: Record<string, unknown>, defaultBrand: string): { familyKey: string; images: string[] } | undefined {
  const context = [unit.title, unit.subtitle, unit.id, unit.href, unit.buyHref].map((value) => String(value ?? "")).join(" ");
  const brand = hubUnitBrand(defaultBrand, context);
  const identities = hubUnitVehicleIdentityCandidates(unit);
  for (const candidate of identities) {
    const modelImages = findModelAssetVariants(brand, slugify(candidate), candidate, context);
    const images = modelImages.length
      ? modelImages
      : findListingVehicleAssetVariants(brand, slugify(candidate), candidate, context);
    if (images.length) {
      const familyKey = hubUnitImageFamilyKey(brand, candidate, context, images);
      return { familyKey, images };
    }
  }
  // A known model/chassis with no matching asset should keep the existing
  // brand-level fallback instead of guessing a visually similar but incorrect
  // vehicle or generation from a loose title match.
  if (identities.length) return undefined;

  for (const candidate of hubUnitModelCandidates(unit)) {
    const images = findModelAssetVariants(brand, slugify(candidate), candidate, context);
    if (images.length) {
      // Different trim/year labels can resolve to the same model and body
      // image pool. Keying by that pool lets repeated application cards cycle
      // through its real colour/model variations instead of restarting at
      // the first image for each slightly different label.
      const familyKey = hubUnitImageFamilyKey(brand, candidate, context, images);
      return { familyKey, images };
    }
  }
  return undefined;
}

export function brandImageFor(brand: string, variant: "default" | "hero" = "default"): string {
  const brandKey = pageBrandKey(brand);
  const hints = BRAND_REPRESENTATIVES[brandKey] ?? BRAND_REPRESENTATIVES[`${brandKey}-engines`] ?? [];
  for (const hint of hints) {
    const image = findModelAsset(brandKey, hint, hint, true);
    if (image) return modelCutoutUrl(image, variant === "hero" ? "hero" : undefined);
  }

  // A brand page can exist before a model page is authored. In that case use
  // the first deterministic 45-degree asset from that brand folder only.
  const folder = modelFolder(brandKey);
  if (folder) {
    const first = readAssets(path.join(PUBLIC_DIR, "images", "models", folder))
      .filter((asset) => asset.normalized.includes("45 angle front view"))
      .sort((a, b) => latestYear(b) - latestYear(a) || a.url.localeCompare(b.url))[0];
    if (first) return modelCutoutUrl(first.url, variant === "hero" ? "hero" : undefined);
  }
  return modelCutoutUrl(MODEL_FALLBACK, variant === "hero" ? "hero" : undefined);
}

function engineKeys(identifier: string): string[] {
  const value = normalize(identifier);
  const parts = value.split(" ").filter(Boolean);
  const codes = parts.filter((part) => /[a-z]/.test(part) && /\d/.test(part));
  const compactValue = compact(identifier);
  return [...new Set([value, compactValue, ...parts, ...codes, ...codes.map((code) => code.replace(/^(om|m|b|n|aj|ea|dv|k|r)/, "$1"))])];
}

const GENERIC_ENGINE_TOKENS = new Set(["v6", "v8", "v10", "v12", "tdi", "fsi", "tfsi", "tsi", "cdi", "dci", "hdi", "mpi", "gdi", "crdi", "cdti"]);

// The engine archive also contains editorial/model artwork. Those files live
// beside real engine cutouts, so a loose code or brand match can otherwise put
// a vehicle photo inside an engine card.
const NON_ENGINE_ASSET_PATTERN = /(vehicle|model[- ]?hero|generation|reliability|common[- ]?problems|application[- ]?(?:vehicle|identification)|ownership|identification|badge|history|dossier|route|question|request|versus|comparison|model[- ]?year)/;

function isLikelyEngineAsset(asset: Asset): boolean {
  if (NON_ENGINE_ASSET_PATTERN.test(asset.normalized)) return false;
  if (asset.url.includes("/images/listings/engines/")) return true;
  return /(engine|motor|powertrain|hero[- ]?real|^hero[- ]|^fe[- ]|^pop[- ])/i.test(asset.normalized);
}

function assetMatchesTerm(asset: Asset, term: string): boolean {
  const normalizedTerm = normalize(term);
  if (!normalizedTerm) return false;
  const normalizedPath = normalize(asset.url);
  const pathTokens = normalizedPath.split(" ").filter(Boolean);
  return normalizedTerm.includes(" ") ? normalizedPath.includes(normalizedTerm) : pathTokens.includes(normalizedTerm);
}

function engineAssets(): Asset[] {
  const cached = ASSET_CACHE.get("__engine-assets__");
  if (cached) return cached;
  const assets = [
    ...readAssets(path.join(PUBLIC_DIR, "images", "engines")),
    ...readAssets(path.join(PUBLIC_DIR, "images", "listings", "engines")),
  ];
  ASSET_CACHE.set("__engine-assets__", assets);
  return assets;
}

function engineBrandTerms(brand?: string): string[] {
  if (!brand) return [];
  const key = pageBrandKey(brand);
  const aliases: Record<string, string[]> = {
    volkswagen: ["volkswagen", "vw"],
    "land-rover": ["land rover", "landrover"],
    "mercedes-benz": ["mercedes", "mercedes benz"],
  };
  return [...new Set([
    key,
    key.replace(/-/g, ""),
    key.split("-")[0],
    ...(aliases[key] ?? []),
  ].filter(Boolean).map(normalize))];
}

function brandEngineFallbacks(brand?: string): string[] {
  const key = pageBrandKey(brand ?? "");
  if (key === "mazda") {
    return [
      "/images/engines/Mazda/mazda-skyactiv-engine-family-engine-hero.webp",
      "/images/engines/Mazda/mazda-mzr-cd-diesel-engine-hero.webp",
      "/images/engines/Mazda/mazda-mzr-petrol-engine-family-engine.webp",
    ].filter(exists);
  }
  const names = key === "mercedes-benz"
    ? ["mercedes"]
    : key === "land-rover"
      ? ["land-rover", "range-rover"]
      : [key];
  return [...new Set(names.flatMap((name) => [1, 2, 3].map((variant) => `/images/engines/${name}-engine-${variant}.webp`)))].filter(exists);
}

export function brandEngineImagesFor(brand: string): string[] {
  return brandEngineFallbacks(brand).slice(0, 2);
}

function mazdaEngineImage(identifier: string, brand?: string): string | undefined {
  if (pageBrandKey(brand ?? "") !== "mazda") return undefined;
  const code = normalize(identifier);
  if (/\b(?:13b|renesis|rotary)\b/.test(code)) return ENGINE_FALLBACK;
  if (/\bdv6\b/.test(code)) return "/images/engines/Citroen/citroen-psa-dv6-1-6-hdi-diesel-engine-hero.webp";
  if (/\b(?:mzr\s*cd|diesel|turbo diesel|bt 50)\b/.test(code)) return "/images/engines/Mazda/mazda-mzr-cd-diesel-engine-hero.webp";
  if (/\b(?:mzr|disi|petrol)\b/.test(code)) return "/images/engines/Mazda/mazda-mzr-petrol-engine-family-engine.webp";
  if (/skyactiv|phev/.test(code)) return "/images/engines/Mazda/mazda-skyactiv-engine-family-engine-hero.webp";
  return undefined;
}

function stableIndex(value: string, length: number): number {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return length ? hash % length : 0;
}

function findEngineAsset(identifier: string, brand?: string): string | undefined {
  const cacheKey = `${normalize(identifier)}|${brand ?? ""}`;
  const cached = ENGINE_RESULT_CACHE.get(cacheKey);
  if (cached) return cached === ENGINE_FALLBACK ? undefined : cached;
  const mazdaImage = mazdaEngineImage(identifier, brand);
  if (mazdaImage && exists(mazdaImage)) {
    ENGINE_RESULT_CACHE.set(cacheKey, mazdaImage);
    return mazdaImage;
  }
  const keys = engineKeys(identifier);
  // Do not use trim/configuration words such as V10 or TDI as engine IDs. A
  // generic V10 asset (for example a Dodge Viper image) must never be selected
  // for an Audi or Mercedes card just because its title contains "V10".
  const primaryKeys = keys.filter((key) => /[a-z]/.test(key) && /\d/.test(key) && key.length >= 3 && !GENERIC_ENGINE_TOKENS.has(key));
  const overrideKeys = primaryKeys.map(compact);
  for (const key of overrideKeys) {
    const override = ENGINE_OVERRIDES[key]?.find(exists);
    if (override) {
      ENGINE_RESULT_CACHE.set(cacheKey, override);
      return override;
    }
  }

  const brandTerms = engineBrandTerms(brand);
  const candidates = engineAssets()
    .filter(isLikelyEngineAsset)
    .map((asset) => {
      const codeMatch = primaryKeys.some((key) => asset.normalized.split(" ").includes(normalize(key)));
      if (!codeMatch) return { asset, score: -1 };
      let score = 100;
      if (asset.url.includes("/images/engines/hero-real-")) score += 50;
      else if (asset.url.includes("/images/listings/engines/")) score += 40;
      else if (asset.url.includes("/images/engines/hero-")) score += 30;
      else if (asset.url.includes("/images/engines/fe-")) score += 20;
      else if (asset.url.includes("/images/engines/pop-")) score += 10;
      if (brandTerms.some((term) => assetMatchesTerm(asset, term))) score += 20;
      return { asset, score };
    })
    .filter((item) => item.score >= 100)
    .sort((a, b) => b.score - a.score || a.asset.url.localeCompare(b.asset.url));
  const result = candidates[0]?.asset.url;
  if (result) {
    ENGINE_RESULT_CACHE.set(cacheKey, result);
    return result;
  }

  // If there is no code-specific asset yet, keep the card relevant to its brand
  // instead of falling back to the old generic/Mercedes engine image. This is
  // especially important for extracted brand and model feature cards whose
  // listing image may not have the engine code in its filename.
  const brandFallback = brandEngineFallbacks(brand)[stableIndex(identifier, brandEngineFallbacks(brand).length)]
    ?? engineAssets()
    .filter(isLikelyEngineAsset)
    .filter((asset) => brandTerms.some((term) => assetMatchesTerm(asset, term)))
    .map((asset) => {
      let score = 0;
      if (asset.url.includes("/images/listings/engines/")) score += 100;
      if (asset.normalized.includes("engine")) score += 25;
      if (asset.normalized.includes("hero")) score += 10;
      if (brandTerms.some((term) => assetMatchesTerm(asset, term))) score += 20;
      return { asset, score };
    })
    .sort((a, b) => b.score - a.score || a.asset.url.localeCompare(b.asset.url))[0]?.asset.url;
  const fallback = brandFallback ?? ENGINE_FALLBACK;
  ENGINE_RESULT_CACHE.set(cacheKey, fallback);
  return brandFallback;
}

export function engineImageFor(identifier: string, brand?: string): string {
  return findEngineAsset(identifier, brand) ?? ENGINE_FALLBACK;
}

function slugify(value: string): string {
  return normalize(value).replace(/ /g, "-");
}

function modelFromHref(href: unknown, fallbackName: string): string {
  if (typeof href === "string") {
    const parts = href.split(/[?#]/)[0].split("/").filter(Boolean);
    if (parts.length >= 2 && parts[0] !== "engines") return parts[1];
  }
  return slugify(fallbackName);
}

function engineFromHref(href: unknown): string {
  if (typeof href !== "string") return "";
  const parts = href.split(/[?#]/)[0].split("/").filter(Boolean);
  const engines = parts.indexOf("engines");
  return engines >= 0 ? parts[engines + 1] ?? "" : "";
}

function cardIdentifier(card: Record<string, unknown>): string {
  const hrefEngine = engineFromHref(card.buyHref ?? card.href);
  return String(
    card.code ??
      card.engineCode ??
      card.engineSlug ??
      card.slug ??
      (hrefEngine || card.id || card.title || card.name || ""),
  );
}

function engineCards<T extends Record<string, unknown>>(cards: T[] | undefined, brand?: string): T[] | undefined {
  return cards?.map((card) => ({ ...card, image: engineImageFor(cardIdentifier(card), brand) }));
}

export function resolveBrandImages<T extends Record<string, any>>(data: T, brandSlug: string): T {
  const brand = data.hero?.brand ?? brandSlug;
  const representative = brandImageFor(brandSlug);
  const heroRepresentative = brandImageFor(brandSlug, "hero");
  const brandEngineImages = brandEngineImagesFor(brand);
  const firstFamilyCode = data.engineFamilies?.families?.[0]?.code ?? data.hero?.cards?.[0]?.code ?? brand;
  const priceFor = (code: string) => data.engineFamilies?.families?.find((family: Record<string, unknown>) => String(family.code).toLowerCase().startsWith(String(code).toLowerCase()))?.priceFrom;
  return {
    ...data,
    hero: {
      ...data.hero,
      carImage: heroRepresentative,
      cards: engineCards(data.hero?.cards, brand)?.map((card: Record<string, unknown>) => ({ ...card, priceFrom: priceFor(String(card.code ?? "")) })),
    },
    featuredEngines: {
      ...data.featuredEngines,
      engines: engineCards(data.featuredEngines?.engines, brand),
    },
    shopByModel: {
      ...data.shopByModel,
      models: data.shopByModel?.models?.map((model: Record<string, unknown>) => ({
        ...model,
        image: modelImageFor(brandSlug, modelFromHref(model.href, String(model.name ?? "")), String(model.name ?? "")),
      })),
    },
    engineFamilies: {
      ...data.engineFamilies,
      image: engineImageFor(firstFamilyCode, brand),
      families: data.engineFamilies?.families?.map((family: Record<string, unknown>) => ({ ...family, image: engineImageFor(String(family.code ?? ""), brand) })),
    },
    priceGuide: {
      ...data.priceGuide,
      image: engineImageFor(firstFamilyCode, brand),
    },
    usedVsRecon: {
      ...data.usedVsRecon,
      options: data.usedVsRecon?.options?.map((option: Record<string, unknown>, index: number) => ({
        ...option,
        image: brandEngineImages[index] ?? option.image,
      })),
    },
    about: { ...data.about, carImage: representative },
    cta: { ...data.cta, carImage: heroRepresentative },
  } as T;
}

export function resolveModelImages<T extends Record<string, any>>(data: T, brandSlug: string, modelSlug: string): T {
  const brand = data.hero?.brand ?? brandSlug;
  const modelImage = modelImageFor(brandSlug, modelSlug, data.hero?.model);
  const heroModelImage = modelImageFor(brandSlug, modelSlug, data.hero?.model, "hero");
  return {
    ...data,
    hero: {
      ...data.hero,
      carImage: heroModelImage,
      carImageLight: heroModelImage,
      cards: engineCards(data.hero?.cards, brand),
    },
    featured: {
      ...data.featured,
      engines: engineCards(data.featured?.engines, brand),
    },
    priceGuide: {
      ...data.priceGuide,
      generations: data.priceGuide?.generations?.map((generation: Record<string, unknown>) => ({ ...generation, image: modelImage })),
    },
    generations: {
      ...data.generations,
      items: data.generations?.items?.map((generation: Record<string, unknown>) => ({ ...generation, image: modelImage })),
    },
    cta: { ...data.cta, image: modelImage },
  } as T;
}

export function resolveHubImages<T extends Record<string, any>>(data: T, engineSlug: string): T {
  const engineImage = engineImageFor(engineSlug, data.hero?.brand);
  const sourceUnits: Array<Record<string, unknown>> = data.applications?.units ?? [];
  const defaultBrand = String(data.hero?.brand ?? "");
  const hubUnitImageOverrides: Record<string, Record<string, string>> = {
    dv6: {
      "citroen-passenger": "/images/models/Citreon/citroën-c3-rounded modern supermini-4th gen-2025-c3-45-angle-front-view.webp",
      "citroen-berlingo": "/images/models/Citreon/citroën-berlingo-practical modern compact van mpv-3rd gen-2022-berlingo-45-angle-front-view.webp",
      "psa-fiat-vans": "/images/models/Fiat/fiat-scudo-medium commercial van-290-van-2019-scudo-45-angle-front-view.webp",
      "peugeot-passenger": "/images/models/peugeot-dv6-passenger-cutout.webp",
      "peugeot-partner": "/images/models/peugeot-dv6-partner-silver-cutout.webp",
      "ford-duratorq": "/images/models/Ford/ford-focus-mk2-st-hatchback-2006-2000s icon-electric orange-focus st-45-angle-front-view.webp",
      "volvo-mazda": "/images/models/Volvo/volvo-s40-compact volvo saloon-ii-saloon-2008-silver-s40-45-angle-front-view.webp",
    },
  };
  const imageOptions: Array<ReturnType<typeof hubUnitModelImageOptions>> = sourceUnits.map((unit) => {
    const override = hubUnitImageOverrides[engineSlug]?.[String(unit.id ?? "")];
    return override
      ? { familyKey: `${engineSlug}|${String(unit.id)}`, images: [override] }
      : hubUnitModelImageOptions(unit, defaultBrand);
  });
  const familyPools = new Map<string, string[]>();
  const familyHashes = new Map<string, Set<string>>();
  for (const options of imageOptions) {
    if (!options) continue;
    const pool = familyPools.get(options.familyKey) ?? [];
    const hashes = familyHashes.get(options.familyKey) ?? new Set<string>();
    for (const image of options.images) {
      const hash = modelAssetVersion(image);
      if (hashes.has(hash)) continue;
      hashes.add(hash);
      pool.push(image);
    }
    familyPools.set(options.familyKey, pool);
    familyHashes.set(options.familyKey, hashes);
  }

  const familyUsage = new Map<string, Set<string>>();
  const familyCounts = new Map<string, number>();
  const units = sourceUnits.map((unit: Record<string, unknown>, index: number) => {
    const options = imageOptions[index];
    if (!options) return { ...unit, image: brandImageFor(hubUnitBrand(defaultBrand, String(unit.title ?? ""))) };
    const used = familyUsage.get(options.familyKey) ?? new Set<string>();
    const pool = familyPools.get(options.familyKey) ?? options.images;
    const assignmentIndex = familyCounts.get(options.familyKey) ?? 0;
    const preferred = options.images.find((image) => !used.has(modelAssetVersion(image)));
    const image =
      preferred ??
      pool.find((item) => !used.has(modelAssetVersion(item))) ??
      pool[assignmentIndex % pool.length] ??
      options.images[0];
    used.add(modelAssetVersion(image));
    familyUsage.set(options.familyKey, used);
    familyCounts.set(options.familyKey, assignmentIndex + 1);
    return { ...unit, image: modelCutoutUrl(image) };
  });
  return {
    ...data,
    hero: { ...data.hero, heroImage: engineImage, heroImageLight: engineImage },
    applications: {
      ...data.applications,
      units,
    },
  } as T;
}

export function resolveListingImages<T extends Record<string, any>>(data: T, engineSlug: string): T {
  const engineImage = engineImageFor(engineSlug);
  return {
    ...data,
    hero: {
      ...data.hero,
      gallery: data.hero?.gallery?.map((item: Record<string, unknown>) =>
        item.kind === "engine" ? { ...item, src: engineImage, thumb: engineImage, trimmed: false } : item,
      ),
    },
    about: { ...data.about, image: engineImage, trimmed: false },
  } as T;
}

export function resolveEngineCollection<T extends Record<string, any>>(data: T, brand?: string): T {
  return { ...data, engines: engineCards(data.engines, brand) } as T;
}

export function resolveBrandCollection<T extends Record<string, any>>(data: T): T {
  return {
    ...data,
    brands: data.brands?.map((brand: Record<string, unknown>) => ({
      ...brand,
      car: brandImageFor(String(brand.href ?? brand.name ?? "").split("/").filter(Boolean)[0] || slugify(String(brand.name ?? ""))),
    })),
  } as T;
}
