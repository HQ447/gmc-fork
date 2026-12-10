import { readdirSync } from "node:fs";
import path from "node:path";
import type { HubPageData } from "@/lib/hub";
import { modelCutoutUrl } from "@/lib/imageMapping";

type ApplicationUnit = HubPageData["applications"]["units"][number];
type ModelPhoto = { src: string; tokens: Set<string> };
type UnitWithFallback<T> = T & { fallbackImage?: string };

const modelRoot = path.join(process.cwd(), "public", "images", "models");
const brandFolders = readdirSync(modelRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const photosByBrand = new Map<string, ModelPhoto[]>();

const stopWords = new Set([
  "and", "the", "for", "with", "fits", "fit", "engine", "engines", "family", "model", "variant",
  "petrol", "diesel", "hybrid", "front", "back", "view", "angle", "series", "new", "historical", "used",
  "reconditioned", "turbo", "twin", "single", "power", "ps", "hp", "kw", "litre", "liter", "dci",
  "tdi", "tsi", "tfsi", "fsi", "tdv6", "tdv8", "v6", "v8", "v10", "v12",
]);

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function compact(value: string) {
  return normalize(value).replace(/[^a-z0-9]+/g, "");
}

function tokens(value: string) {
  const normalized = normalize(value);
  const separateWords = normalized.match(/[a-z0-9]+/g) ?? [];
  const hyphenatedTerms = (normalized.match(/\b[a-z0-9]+(?:-[a-z0-9]+)+\b/g) ?? [])
    .flatMap((term) => {
      const parts = term.split("-");
      return parts.slice(0, -1).map((part, index) => `${part}-${parts[index + 1]}`);
    });
  return new Set(
    [...separateWords, ...hyphenatedTerms]
      .filter((token) => token.length > 1 && !stopWords.has(token) && !/^(?:19|20)\d{2}$/.test(token)),
  );
}

function folderForBrand(brand: string) {
  const key = compact(brand);
  const aliases: Record<string, string[]> = {
    bmw: ["bmwsplit"],
    mercedesbenz: ["mercedes"],
    vw: ["volkswagen"],
    volkswagen: ["volkswagen"],
    landrover: ["landroverrangerover"],
    landroverrangerover: ["landroverrangerover"],
    citroen: ["citreon", "citroen"],
  };
  const candidates = aliases[key] ?? [key];
  return brandFolders.find((folder) => candidates.includes(compact(folder)));
}

function folderAliases(folder: string) {
  const key = compact(folder);
  const aliases: Record<string, string[]> = {
    bmwsplit: ["bmw"],
    mercedes: ["mercedes", "mercedes benz"],
    landroverrangerover: ["land rover", "range rover"],
    citreon: ["citroen"],
    volkswagen: ["volkswagen", "vw"],
  };
  return aliases[key] ?? [folder];
}

function folderForApplication(brand: string, title: string) {
  const titleKey = ` ${normalize(title).replace(/[^a-z0-9]+/g, " ").trim()} `;
  const titleFolder = brandFolders.find((folder) => folderAliases(folder).some((alias) => {
    const aliasKey = normalize(alias).replace(/[^a-z0-9]+/g, " ").trim();
    return aliasKey && titleKey.includes(` ${aliasKey} `);
  }));
  return titleFolder ?? folderForBrand(brand);
}

function modelPhotos(brand: string, title = "") {
  const folder = title ? folderForApplication(brand, title) : folderForBrand(brand);
  if (!folder) return [];
  const key = compact(folder);
  const cached = photosByBrand.get(key);
  if (cached) return cached;

  const directory = path.join(modelRoot, folder);
  const filenames = readdirSync(directory)
    .filter((filename) => /45-angle-front-view\.webp$/i.test(filename))
    .sort((a, b) => a.localeCompare(b));
  const seenFiles = new Set<string>();
  const photos = filenames.flatMap((filename) => {
    // Some imports include a second copy named "(2)"; treat it as the same photo.
    const signature = normalize(filename.replace(/\s*\(\d+\)/g, ""));
    if (seenFiles.has(signature)) return [];
    seenFiles.add(signature);
    const relativePath = `/images/models/${folder}/${filename}`;
    return [{
      // Keep the filesystem path decoded here. modelCutoutUrl applies query
      // encoding after embedding this path in the cutout endpoint.
      src: relativePath,
      tokens: tokens(filename),
    }];
  });
  photosByBrand.set(key, photos);
  return photos;
}

function fitmentText(unit: ApplicationUnit) {
  const fitment = unit.subtitle?.match(/\bfits?\s+(.+?)(?:[—–;]|$)/i)?.[1];
  return fitment || unit.title;
}

function targetWeights(unit: ApplicationUnit, folder?: string) {
  const weights = new Map<string, number>();
  const titleKey = normalize(unit.title);
  if (/\bep6\b/.test(titleKey)) {
    if (/high.performance/.test(titleKey)) return new Map([["rcz", 8]]);
    if (/naturally aspirated/.test(titleKey)) return new Map([["207", 8]]);
    return new Map([["308", 8]]);
  }
  if (/\bpeugeot passenger cars\b/.test(titleKey)) return new Map([["308", 8]]);
  const makeTokens = new Set((folder ? folderAliases(folder) : []).flatMap((alias) => [...tokens(alias)]));
  const phrases = fitmentText(unit).replace(/\s*\([^)]*\)/g, "").split(/\s*,\s*/).filter(Boolean);
  phrases.forEach((phrase, index) => {
    const phraseTokens = [...tokens(phrase)].filter((token) => !makeTokens.has(token));
    const modelKey = phraseTokens.find((token) => /\d/.test(token) && !/^\d{2,4}$/.test(token))
      ?? phraseTokens.find((token) => token.includes("-"))
      ?? phraseTokens[0];
    const modelWeight = Math.max(2, 6 - index);
    for (const token of phraseTokens) {
      const weight = token === modelKey ? modelWeight : 1;
      weights.set(token, Math.max(weights.get(token) ?? 0, weight));
    }
  });
  if (compact(folder ?? "") === "mini" && weights.has("f55")) weights.set("f56", 4);
  return weights;
}

function photoScore(photo: ModelPhoto, targetTokens: Map<string, number>) {
  let score = 0;
  for (const [token, weight] of targetTokens) {
    if (photo.tokens.has(token)) score += weight;
  }
  return score;
}

function imageKey(src: string) {
  return decodeURIComponent(src.split(/[?#]/, 1)[0]).toLowerCase();
}

/** Assigns the closest same-brand car image to each engine application card. */
export function withApplicationModelImages<T extends HubPageData["applications"]>(
  applications: T,
  brand: string,
): Omit<T, "units"> & { units: Array<UnitWithFallback<T["units"][number]>> } {
  const used = new Set<string>();
  let previous = "";

  const units = applications.units.map((unit) => {
    const folder = folderForApplication(brand, unit.title);
    const photos = folder ? modelPhotos(brand, unit.title) : [];
    const target = targetWeights(unit, folder);
    const ranked = photos
      .map((photo) => ({ photo, score: photoScore(photo, target) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.photo.src.localeCompare(b.photo.src));
    const bestScore = ranked[0]?.score ?? 0;
    const relevant = bestScore >= 3 ? ranked.filter(({ score }) => score >= Math.max(3, bestScore - 2)) : [];
    const preferred = [
      ...relevant.map(({ photo }) => photo),
      ...photos.filter((photo) => !relevant.some(({ photo: match }) => match.src === photo.src)),
    ];
    const image = preferred.find((photo) => !used.has(imageKey(photo.src)) && imageKey(photo.src) !== previous)
      ?? preferred.find((photo) => imageKey(photo.src) !== previous);
    const fallbackImage = preferred.find((photo) => photo.src !== image?.src && !used.has(imageKey(photo.src)) && imageKey(photo.src) !== previous)
      ?? preferred.find((photo) => photo.src !== image?.src && imageKey(photo.src) !== previous);
    const source = image?.src ?? unit.image;
    const src = image ? modelCutoutUrl(source) : source;
    const selectedKey = imageKey(source);
    used.add(selectedKey);
    previous = selectedKey;
    return {
      ...unit,
      image: src,
      fallbackImage: fallbackImage ? modelCutoutUrl(fallbackImage.src) : undefined,
    };
  });

  return { ...applications, units };
}
