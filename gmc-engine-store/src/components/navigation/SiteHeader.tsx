import Link from 'next/link';
import Image from 'next/image';
import catalogue from '../../lib/navigation/catalogue.json';
import { Disclosure } from './Disclosure';
import { CatalogueFilter } from './CatalogueFilter';
import { EngineSearch } from './EngineSearch';
import { ModelThemeToggle } from './ModelThemeToggle';
import { ResponsiveNavigation } from './ResponsiveNavigation';
import { BrandMenuList } from './BrandMenuList';

export function SiteHeader() {
  return <header className="en-header">
    <a className="en-skip" href="#main-content">Skip to content</a>
    <div className="en-header-inner">
      <Link href="/" className="en-logo" aria-label="ENGINED home">
        <Image src="/images/brands/engined-logo-mark.png" alt="" aria-hidden="true" width={48} height={33} priority />
        <span className="en-logo-copy"><strong>ENGINED</strong><span>GENUINE MOTOR CONNECTION</span></span>
      </Link>
      <ResponsiveNavigation>
      <nav className="en-primary" aria-label="Main navigation">
        <Disclosure id="en-brands-models" label="Brands & Models">
          <div className="en-mega-title"><h2>Find Your Vehicle</h2><Link prefetch={false} href="/brands">Browse all brands →</Link></div>
          <BrandMenuList brands={catalogue.brands} />
        </Disclosure>
        <Disclosure id="en-engines" label="Engines">
          <div className="en-mega-title"><h2>Find An Engine Code</h2><Link prefetch={false} href="/engines">Browse all engine hubs →</Link></div>
          <p className="en-menu-note">Engine codes help narrow your search. Confirm exact compatibility with your supplier.</p>
          <CatalogueFilter label="Filter engine codes and families">
            <div className="en-engine-grid">{catalogue.engineGroups.map(group => <section key={group.id} data-catalogue-group><h3>{group.label}</h3><ul>{group.engines.map(engine => <li key={engine.href}><Link data-catalogue-link data-search={`${engine.label} ${engine.aliases.join(' ')}`} prefetch={false} href={engine.href}>{engine.label}</Link></li>)}</ul></section>)}</div>
          </CatalogueFilter>
        </Disclosure>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/buying-help">Buying help</Link>
        <Link href="/blog">Blog</Link>
      </nav>
      </ResponsiveNavigation>
      <div className="en-header-actions"><div className="en-desktop-search"><EngineSearch /></div><ModelThemeToggle /></div>
    </div>
  </header>;
}
