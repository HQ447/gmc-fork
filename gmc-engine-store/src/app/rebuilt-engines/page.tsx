import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import MarkdownArticle from "@/components/content/MarkdownArticle";
import structuredData from "@/data/essentialPageSchemas/rebuilt-engines.json";
import content from "@/data/editorialPages/rebuilt-engines.json";

export const metadata: Metadata = {
  title: "Rebuilt Engines Explained | Parts, Checks & Quotes | ENGINED",
  description: "Understand rebuilt engine descriptions, compare them with Used and Reconditioned offers, and learn what evidence and supplier terms to request.",
  alternates: { canonical: "/rebuilt-engines" },
  robots: { index: true, follow: true },
  openGraph: { title: "Rebuilt Engines Explained | Parts, Checks & Quotes | ENGINED", description: "Understand rebuilt engine descriptions, compare them with Used and Reconditioned offers, and learn what evidence and supplier terms to request.", url: "/rebuilt-engines", type: "article" },
};

export default function RebuiltEnginesPage() {
  return <ContentPageShell title="Rebuilt Engines: Understand The Description Before You Buy" structuredData={structuredData}>
    <MarkdownArticle markdown={content.markdown} />
  </ContentPageShell>;
}
