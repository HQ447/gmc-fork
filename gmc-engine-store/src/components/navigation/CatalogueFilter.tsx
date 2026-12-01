'use client';
import { useId, useRef, useState, type ReactNode } from 'react';
import { normalise } from '../../lib/navigation/search';

// Filters existing HTML; does not remove links from the server response.
export function CatalogueFilter({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [count, setCount] = useState<number | null>(null);
  return <div ref={ref}>
    <label className="en-filter-label" htmlFor={id}>{label}</label>
    <input id={id} type="search" className="en-filter" placeholder="Type to filter…" onChange={(event) => {
      const query = normalise(event.target.value);
      let total = 0;
      ref.current?.querySelectorAll<HTMLElement>('[data-catalogue-link]').forEach(link => {
        const match = !query || normalise(link.dataset.search || link.textContent || '').includes(query);
        link.hidden = !match;
        if (match) total += 1;
      });
      ref.current?.querySelectorAll<HTMLElement>('[data-catalogue-group]').forEach(group => {
        const matches = Array.from(group.querySelectorAll<HTMLElement>('[data-catalogue-link]')).some(link => !link.hidden);
        group.hidden = !matches;
        const headingLink = group.querySelector<HTMLElement>('h3 [data-catalogue-link]');
        if (matches && headingLink) headingLink.hidden = false;
      });
      setCount(total);
    }} />
    <span className="en-filter-count" role="status">{count === null ? '' : `${count} matching links`}</span>
    <div className="en-catalogue-scroll">{children}</div>
  </div>;
}
