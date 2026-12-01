import Link from "next/link";
import type { Metadata } from "next";
import index from "@/lib/navigation/search-index.json";
import { searchCatalogue } from "@/lib/navigation/search";

export const metadata: Metadata = {
  title: "Search engines and models | ENGINED",
  robots: { index: false, follow: true },
};

export default function SearchPage({ searchParams }: { searchParams: { q?: string | string[] } }) {
  const rawQuery = searchParams.q;
  const query = (typeof rawQuery === "string" ? rawQuery : Array.isArray(rawQuery) ? rawQuery[0] : "").slice(0, 120);
  const results = searchCatalogue(index, query, index.length);

  return (
    <main id="main-content" className="en-page">
      <h1>Search ENGINED</h1>
      <form action="/search" method="get" role="search">
        <label htmlFor="page-search">Engine code, brand or model</label>
        <input id="page-search" name="q" defaultValue={query} maxLength={120} type="search" />
        <button type="submit">Search</button>
      </form>
      {!query.trim() ? (
        <p>Enter a code such as OM651, or a vehicle model.</p>
      ) : (
        <>
          <p>{results.length} results for “{query}”</p>
          <ul className="en-results-list">
            {results.map((result) => (
              <li key={result.href}>
                <Link prefetch={false} href={result.href}>{result.label}</Link>
                <small>{result.kind}</small>
              </li>
            ))}
          </ul>
          {!results.length && <p>Try a shorter code, or <Link href="/brands">browse by brand</Link>.</p>}
        </>
      )}
      <p>Search results help you find relevant pages. Your supplier must confirm exact engine compatibility.</p>
    </main>
  );
}
