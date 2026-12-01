'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { normalise } from '../../lib/navigation/search';

type BrandModel = {
  label: string;
  href: string;
  aliases: string[];
};

type BrandEntry = {
  label: string;
  href: string;
  aliases: string[];
  models: BrandModel[];
};

function includesQuery(value: string, query: string) {
  return query.split(' ').every((term) => normalise(value).includes(term));
}

export function BrandMenuList({ brands }: { brands: BrandEntry[] }) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [openBrand, setOpenBrand] = useState<string | null | undefined>(undefined);
  const normalizedQuery = normalise(query);

  const matches = brands.map((brand) => {
    const brandMatches = !normalizedQuery
      || includesQuery([brand.label, ...brand.aliases].join(' '), normalizedQuery);
    const matchingModels = !normalizedQuery
      ? brand.models
      : brand.models.filter((model) => includesQuery([model.label, ...model.aliases].join(' '), normalizedQuery));
    return { brand, brandMatches, matchingModels };
  }).filter(({ brandMatches, matchingModels }) => !normalizedQuery || brandMatches || matchingModels.length > 0);

  const autoOpenBrand = normalizedQuery
    ? matches.find(({ matchingModels }) => matchingModels.length > 0)?.brand.href ?? null
    : null;
  const openBrandExists = matches.some(({ brand }) => brand.href === openBrand);
  const activeBrand = openBrand === undefined ? autoOpenBrand : openBrandExists ? openBrand : null;
  const matchingModelCount = matches.reduce((count, entry) => count + entry.matchingModels.length, 0);

  return (
    <div className="en-brand-catalogue">
      <label className="en-filter-label" htmlFor={searchId}>Filter brands and models</label>
      <input
        id={searchId}
        type="search"
        className="en-filter"
        placeholder="Type to filter…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpenBrand(undefined);
        }}
      />
      <span className="en-filter-count" role="status" aria-live="polite">
        {normalizedQuery ? matches.length + ' brands · ' + matchingModelCount + ' models' : ''}
      </span>
      <div className="en-catalogue-scroll">
        <div className="en-brand-grid en-brand-accordion">
          {matches.map(({ brand, brandMatches, matchingModels }) => {
            const isOpen = activeBrand === brand.href;
            const visibleModels = normalizedQuery && !brandMatches ? matchingModels : brand.models;
            const modelsId = 'en-brand-models-' + brand.href.split('/').filter(Boolean).join('-');
            const searchText = [brand.label, ...brand.aliases].join(' ');

            return (
              <section className="en-brand-group" data-open={isOpen ? 'true' : 'false'} key={brand.href}>
                <h3 className="en-brand-heading">
                  <Link href={brand.href} prefetch={false} className="en-brand-link" data-search={searchText}>
                    {brand.label}
                  </Link>
                  <button
                    type="button"
                    className="en-brand-toggle"
                    aria-label={(isOpen ? 'Close ' : 'Open ') + brand.label + ' models'}
                    aria-expanded={isOpen}
                    aria-controls={modelsId}
                    onClick={() => setOpenBrand(isOpen ? null : brand.href)}
                  >
                    <svg className="en-chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none">
                      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </h3>
                <ul id={modelsId} className="en-brand-models">
                  {visibleModels.map((model) => (
                    <li key={model.href}>
                      <Link href={model.href} prefetch={false} data-search={[model.label, ...model.aliases].join(' ')}>
                        {model.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {normalizedQuery && matches.length === 0 && (
            <p className="en-menu-note en-brand-empty">No matching brands or models.</p>
          )}
        </div>
      </div>
    </div>
  );
}
