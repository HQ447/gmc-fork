import type { Metadata } from "next";
import ContentPageShell from "@/components/content/ContentPageShell";
import MarkdownArticle from "@/components/content/MarkdownArticle";
import structuredData from "@/data/essentialPageSchemas/car-engines.json";
import content from "@/data/editorialPages/car-engines.json";

export const metadata: Metadata = {
  title: "Car Engines Explained | Replacement Engine Buying Guide",
  description: "Understand how car engines work, compare replacement options and learn what to check before buying a Used or Reconditioned engine from a supplier.",
  alternates: { canonical: "/car-engines" },
  robots: { index: true, follow: true },
  openGraph: { title: "Car Engines Explained | Replacement Engine Buying Guide", description: "Understand how car engines work, compare replacement options and learn what to check before buying a Used or Reconditioned engine from a supplier.", url: "/car-engines", type: "article" },
};

export default function CarEnginesPage() {
  return <ContentPageShell title="Car Engines: How They Work And How To Choose A Replacement" structuredData={structuredData}>
    <MarkdownArticle markdown={content.markdown} />
  </ContentPageShell>;
}
