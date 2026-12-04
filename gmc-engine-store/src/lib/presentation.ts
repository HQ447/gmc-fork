/** Present titles with an initial capital on every word, while preserving acronyms and names. */
export function capitalizeTitleWords(value: string): string {
  return formatEngineConditionText(value).replace(
    /(^|[^\p{L}\p{N}'’])(\p{L})/gu,
    (_match, prefix: string, character: string) => `${prefix}${character.toUpperCase()}`,
  );
}

/** Capitalise engine-condition terms and the common guide-price headings. */
export function formatEngineConditionText(value: string): string {
  return value
    .replace(/\b(used|reconditioned)\s+from\b/gi, (match) =>
      match.toLowerCase().startsWith("used") ? "Used From" : "Reconditioned From",
    )
    .replace(/\bused\b/gi, "Used")
    .replace(/\breconditioned\b/gi, "Reconditioned");
}

/** Normalise Mercedes-Benz class names without changing unrelated model names. */
export function formatMercedesClassName(value: string): string {
  const prefixes = ["GLS", "GLA", "GLB", "GLC", "GLE", "GLK", "CLA", "CLS", "CLK", "SLK", "SLC", "CL", "SL", "A", "B", "C", "E", "G", "M", "R", "S", "V", "X"];
  const className = new RegExp(`\\b(${prefixes.join("|")})\\s*-*\\s*class\\b`, "gi");
  return value.replace(className, (_match, prefix: string) => `${prefix.toUpperCase()}-Class`);
}

/** Format Mercedes-Benz model codes while leaving names from other makes intact. */
export function formatMercedesModelName(value: string, brand = ""): string {
  const formatted = formatMercedesClassName(value);
  if (!/mercedes(?:-benz)?/i.test(`${brand} ${value}`)) return formatted;
  return formatted.replace(/\b(GLS|GLA|GLB|GLC|GLE|GLK|CLA|CLS|CLK|SLK|SLC|CL|SL)\b/gi, (prefix) => prefix.toUpperCase());
}
