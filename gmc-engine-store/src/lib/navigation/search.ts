export interface SearchEntry { label: string; href: string; kind: string; aliases: string[] }
export function normalise(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
export function searchCatalogue(entries: SearchEntry[], query: string, limit = 40): SearchEntry[] {
  const raw = normalise(query).slice(0, 120);
  if (!raw) return [];
  const terms = raw.split(' ');
  const compact = (value: string) => normalise(value).replace(/ /g, '');
  return entries.map(entry => {
    const label = normalise(entry.label);
    const aliases = [entry.label, ...entry.aliases];
    const haystack = normalise(aliases.join(' '));
    const exact = aliases.some(value => normalise(value) === raw || compact(value) === compact(raw));
    const match = exact || terms.every(term => haystack.includes(term));
    return { entry, score: !match ? 0 : exact ? 100 : label.startsWith(raw) ? 70 : label.includes(raw) ? 50 : 20 };
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label, 'en-GB', { numeric: true })).slice(0, limit).map(result => result.entry);
}
