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
          <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-300">
              <a className="hover:text-white" href="/">Home</a>
              <span aria-hidden="true" className="mx-2">/</span>
              <span>{title}</span>
            </nav>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-primary-300">
              ENGINED · Information
            </p>
            <h1 className="mt-3 max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          </div>
        </section>
        <article className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">
            <div className="essential-page-copy">{children}</div>
          </div>
        </article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </main>
    </>
  );
}
