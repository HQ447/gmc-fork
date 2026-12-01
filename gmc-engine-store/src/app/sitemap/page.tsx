import Link from "next/link";
import type { Metadata } from "next";
import catalogue from "@/lib/navigation/catalogue.json";
import registry from "@/lib/navigation/route-registry.json";

export const metadata: Metadata = {
  title: "HTML Sitemap | Engine Pages & Help | ENGINED",
  description: "Browse ENGINED brands, model pages, engine hubs and buying or legal information from one complete page directory.",
  alternates: { canonical: "/sitemap" },
};

export default function SitemapPage() {
  const essentialPages = registry.filter((row) => row.kind === "essential");
  return (
    <main id="main-content" className="en-page en-sitemap-page">
      <p className="en-page-eyebrow">ENGINED · Page directory</p>
      <h1>ENGINED page directory</h1>
      <p><Link href="/brands">Browse all brands</Link> · <Link href="/engines">Browse all engine hubs</Link> · <Link href="/blog">Buying guides</Link></p>
      <section>
        <h2>Brands and models</h2>
        {catalogue.brands.map((brand) => (
          <section key={brand.href}>
            <h3><Link href={brand.href}>{brand.label}</Link></h3>
            {brand.models.length > 0 && (
              <ul>{brand.models.map((model) => <li key={model.href}><Link prefetch={false} href={model.href}>{model.label}</Link></li>)}</ul>
            )}
          </section>
        ))}
      </section>
      <section>
        <h2>Engine hubs</h2>
        {catalogue.engineGroups.map((group) => (
          <section key={group.id}>
            <h3>{group.label}</h3>
            <ul>{group.engines.map((engine) => <li key={engine.href}><Link prefetch={false} href={engine.href}>{engine.label}</Link></li>)}</ul>
          </section>
        ))}
      </section>
      <section>
        <h2>Help, company and policies</h2>
        <ul>{essentialPages.map((page) => <li key={page.href}><Link href={page.href}>{page.label}</Link></li>)}</ul>
      </section>
    </main>
  );
}
