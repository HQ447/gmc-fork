import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import footer from '../../lib/navigation/footer.json';
import catalogue from '../../lib/navigation/catalogue.json';
import socials from '../../lib/navigation/social-links.json';

export function SiteFooter({ cookieSettingsControl }: { cookieSettingsControl: ReactNode }) {
  return <footer className="en-footer">
    <div className="en-footer-top"><div><Link href="/" className="en-logo" aria-label="ENGINED home"><Image src="/images/brands/engined-logo-mark.png" alt="" aria-hidden="true" width={48} height={33} /><span className="en-logo-copy"><strong>ENGINED</strong><span>GENUINE MOTOR CONNECTION</span></span></Link><p>Connecting buyers with independent UK engine suppliers.</p><p className="en-role">Free engine quote requests. Your purchase, payment, delivery, warranty and returns are agreed directly with your chosen supplier, subject to applicable law.</p></div>
    <nav aria-label="Social media"><ul className="en-socials">{socials.filter(social => social.enabled).map(social => <li key={social.label}><a href={social.href} target="_blank" rel="noopener noreferrer">{social.label}<span className="en-sr-only"> (opens in a new tab)</span></a></li>)}</ul></nav></div>
    <div className="en-footer-grid">{footer.groups.map(group => <nav key={group.label} aria-label={group.label}><h2>{group.label}</h2><ul>{group.links.map(link => <li key={link.href}><Link prefetch={false} href={link.href}>{link.label}</Link></li>)}</ul></nav>)}</div>
    <nav className="en-footer-brands" aria-label="Engine brands"><h2>Browse engine brands</h2><ul>{catalogue.brands.map(brand => <li key={brand.href}><Link prefetch={false} href={brand.href}>{brand.label}</Link></li>)}</ul></nav>
    <div className="en-footer-contact"><h2>Contact ENGINED</h2><ul>{footer.contacts.map(contact => <li key={contact.email}>{contact.label}: <a href={`mailto:${contact.email}`}>{contact.email}</a></li>)}</ul></div>
    <p className="en-company">ENGINED is a trading name of PRESTIGE AUTO ENGINEERING LTD, registered in England and Wales. Company number 17406830. Registered office: Unit A5 Windsor Road Commercial Estate, Ramsden Heath, Billericay, United Kingdom, CM11 1QE. This is not an engine collection or return point.</p>
    <div className="en-footer-bottom"><small>© {new Date().getFullYear()} ENGINED. All rights reserved.</small><Link href="/legal">Legal, trust & help</Link>{cookieSettingsControl}<Link href="/sitemap">HTML sitemap</Link></div>
  </footer>;
}
