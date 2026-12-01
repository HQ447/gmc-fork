import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engine Buying Guides & Advice | ENGINED",
  description: "Practical guidance on engine types, supplier quotes, compatibility and warranties before buying a replacement engine.",
  alternates: { canonical: "/blog" },
};

const guides = [
  { href: "/engine-types", title: "Used, reconditioned and rebuilt engines explained" },
  { href: "/compare-engine-quotes", title: "Compare engine quotes" },
  { href: "/engine-compatibility", title: "Check engine compatibility" },
  { href: "/warranty", title: "Understand supplier warranties" },
];

export default function BlogPage() {
  return (
    <main id="main-content" className="en-page">
      <p className="en-page-eyebrow">ENGINED · Advice</p>
      <h1>Engine buying guides</h1>
      <p>Practical information to help you understand engine offers and ask suppliers the right questions.</p>
      <ul className="en-results-list">
        {guides.map((guide) => <li key={guide.href}><Link href={guide.href}>{guide.title}</Link></li>)}
      </ul>
      <p>For a complete pre-purchase checklist, visit <Link href="/buying-help">Buying help</Link>.</p>
    </main>
  );
}
