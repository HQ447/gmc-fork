import registry from './route-registry.json';
import catalogue from './catalogue.json';
export interface Crumb { label: string; href: string }
export function getBreadcrumbs(href: string): Crumb[] {
  if (href === '/') return [{ label: 'Home', href: '/' }];
  const row = registry.find(item => item.href === href);
  if (!row) return [{ label: 'Home', href: '/' }];
  const crumbs: Crumb[] = [{ label: 'Home', href: '/' }];
  if (row.kind === 'brand') crumbs.push({ label: 'Brands', href: '/brands' });
  if (row.kind === 'model') {
    crumbs.push({ label: 'Brands', href: '/brands' });
    const brand = catalogue.brands.find(item => item.href === row.parent);
    if (brand) crumbs.push({ label: brand.label, href: brand.href });
  }
  if (row.kind === 'engine') crumbs.push({ label: 'Engines', href: '/engines' });
  crumbs.push({ label: row.label, href: row.href });
  return crumbs;
}
export const purchaseHelpLinks = [
  { label: 'Buying checklist', href: '/buying-help' },
  { label: 'Confirm compatibility', href: '/engine-compatibility' },
  { label: 'Understand engine condition', href: '/engine-types' },
  { label: 'Supplier warranty information', href: '/warranty' },
];
