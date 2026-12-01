import type { ReactNode } from "react";

type ContentPageShellProps = {
  title: string;
  structuredData: unknown;
  children: ReactNode;
};

export default function ContentPageShell({
  title,
  structuredData,
  children,
}: ContentPageShellProps) {
  const jsonLd = (JSON.stringify(structuredData) ?? "null").replace(/</g, "\\u003c");

  return (
    <>
      <main id="main-content" className="min-h-[60vh] bg-slate-50">
        <section className="bg-navy-900 text-white">
          <div className="essential-page-width py-4 sm:py-5 lg:py-6">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-300 sm:text-sm">
              <a className="hover:text-white" href="/">Home</a>
              <span aria-hidden="true" className="mx-2">/</span>
              <span>{title}</span>
            </nav>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-300 sm:text-xs">
              ENGINED · Information
            </p>
            <h1 className="mt-1.5 max-w-4xl text-2xl font-bold leading-tight tracking-tight capitalize sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          </div>
        </section>
        <article className="essential-page-width pb-3 pt-3 sm:pb-5 sm:pt-4">
          <div className="essential-page-copy">{children}</div>
        </article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </main>
    </>
  );
}
