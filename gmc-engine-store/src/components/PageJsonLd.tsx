export default function PageJsonLd({ schema }: { schema: string | Record<string, unknown> }) {
  const json = (typeof schema === "string" ? schema : JSON.stringify(schema))
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
