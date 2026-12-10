'use client';
import Link from 'next/link';
import { useId, useState } from 'react';
import searchIndex from '../../lib/navigation/search-index.json';
import { searchCatalogue } from '../../lib/navigation/search';

export function EngineSearch() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const results = searchCatalogue(searchIndex, query, 8);
  return <div className="en-search" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}>
    <form action="/search" method="get" role="search">
      <label htmlFor={id} className="en-sr-only">Search Engine Codes, Brands Or Models</label>
      <input id={id} name="q" type="search" autoComplete="off" placeholder="Search Engine Code or Model" value={query} maxLength={120} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} />
      <button type="submit" aria-label="Search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" strokeWidth="1.8" />
        <path d="m15.5 15.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg></button>
    </form>
    {open && query.trim() && <div className="en-search-results">
      <p role="status">{results.length ? 'Suggested pages' : 'No matching pages. Try an engine code or model.'}</p>
      <ul>{results.map(result => <li key={result.href}><Link prefetch={false} href={result.href} onClick={() => setOpen(false)}>{result.label}<small>{result.kind}</small></Link></li>)}</ul>
      <Link prefetch={false} href={`/search?q=${encodeURIComponent(query)}`} onClick={() => setOpen(false)}>View all search results</Link>
    </div>}
  </div>;
}
