import { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./BrandBuyingSections.module.css";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide, BrandRolloutPriceRow } from "@/lib/brandRollout";

type PriceGuide = BrandRolloutPriceGuide;
type BuyingData = BrandBeforeYouOrder;
type ThemeArtwork = { light: string; dark: string };
type Artwork = {
  header?: ThemeArtwork;
  components?: ThemeArtwork;
  delivery?: ThemeArtwork;
  returns?: ThemeArtwork;
};
type SectionCopy = BuyingData["sections"][number];

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const validPrice = (value: number | null): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

function ThemeArtworkImage({
  source,
  className,
  sizes,
}: {
  source: ThemeArtwork;
  className: string;
  sizes: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      <Image src={source.light} alt="" fill sizes={sizes} className={styles.lightImage} />
      <Image src={source.dark} alt="" fill sizes={sizes} className={styles.darkImage} />
    </div>
  );
}

function PriceAnswer({ rows, subject }: { rows: SummaryRow[]; subject: string }) {
  const used = rows.map((row) => row.used);
  const reconditioned = rows.map((row) => row.reconditioned);
  const formatRange = (values: number[]) => {
    const low = Math.min(...values);
    const high = Math.max(...values);
    return low === high ? gbp.format(low) : `${gbp.format(low)} to ${gbp.format(high)}`;
  };

  return (
    <p className={styles.answer}>
      The indicative starting prices for the {rows.length} {subject} engine families below range from {formatRange(used)} for used engines and {formatRange(reconditioned)} for reconditioned engines.
    </p>
  );
}

type SummaryRow = Omit<BrandRolloutPriceRow, "used" | "reconditioned"> & {
  label: string;
  used: number;
  reconditioned: number;
};

function resolveSummary(data: BuyingData, priceGuide: PriceGuide): SummaryRow[] {
  const seen = new Set<string>();
  if (data.summaryGuide.rows.length !== 5) {
    throw new Error("The buying summary must reference exactly five price rows");
  }

  return data.summaryGuide.rows.map((reference) => {
    const row = priceGuide.rows.find((candidate) => candidate.id === reference.id);
    if (
      seen.has(reference.id) ||
      !row ||
      row.status !== "Approved" ||
      !validPrice(row.used) ||
      !validPrice(row.reconditioned)
    ) {
      throw new Error(`Invalid approved buying-summary price row: ${reference.id}`);
    }
    seen.add(reference.id);
    return { ...row, label: reference.label, used: row.used, reconditioned: row.reconditioned };
  });
}

function LinkedCopy({ text }: { text: string }) {
  const pieces = text.split(/(full engine price guide|request quotes)/gi);
  return <>{pieces.map((piece, index) => {
    if (/^full engine price guide$/i.test(piece)) {
      return <Link key={index} href="#engine-price-guide">{piece}</Link>;
    }
    if (/^request quotes$/i.test(piece)) {
      return <Link key={index} href="#supplier-quote">{piece}</Link>;
    }
    return piece;
  })}</>;
}

function Copy({ section, includeAfter = true }: { section: SectionCopy; includeAfter?: boolean }) {
  return (
    <>
      {section.paragraphs.map((paragraph, index) => <p key={`paragraph-${index}`}><LinkedCopy text={paragraph} /></p>)}
      {section.listLabel && <p><strong>{section.listLabel}</strong></p>}
      {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
      {includeAfter && section.after?.map((paragraph, index) => <p key={`after-${index}`}><LinkedCopy text={paragraph} /></p>)}
    </>
  );
}

function FallbackArtwork({ type }: { type: "engine" | "garage" | "returns" }) {
  if (type === "engine") {
    return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 24h9l5-7h16l6 7h8v22H39l-5 6H21l-5-7H9z"/><path d="M22 17v-5h18v5M27 30h10m-8 7h8M6 31h3m44 0h5"/><circle cx="23" cy="47" r="4"/><circle cx="45" cy="47" r="4"/></svg>;
  }
  if (type === "garage") {
    return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 27 27-19 27 19M11 25v31h42V25M19 56V34h26v22M19 41h26m-26 7h26"/></svg>;
  }
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 23a22 22 0 0 1 38-8l4 5M53 10v11H42M53 41a22 22 0 0 1-38 8l-4-5M11 54V43h11"/><path d="m25 27 7-5 7 5M39 37l-7 5-7-5"/></svg>;
}

function DisplayTitle({ title }: { title: string }) {
  const separator = " – ";
  const splitAt = title.indexOf(separator);
  if (splitAt < 0) return <>{title}</>;
  return <>{title.slice(0, splitAt)}<span>{title.slice(splitAt)}</span></>;
}

export default function BrandBuyingSections({
  data,
  priceGuide,
  subject,
  artwork = {},
  theme,
}: {
  data: BuyingData;
  priceGuide: PriceGuide;
  subject: string;
  artwork?: Artwork;
  theme?: "light" | "dark";
}) {
  if (data.sections.length !== 4) throw new Error("Before you order requires exactly four question sections");
  const rows = resolveSummary(data, priceGuide);
  const [cost, ...rightSections] = data.sections;
  const headingPrefix = `buying-${useId().replace(/:/g, "")}`;
  const displayTitle = data.displayTitle.replace(/^Buying a (?=(?:Audi|MG)\b)/i, "Buying an ");
  const sideArtwork: Array<ThemeArtwork | undefined> = [artwork.components, artwork.delivery, artwork.returns];
  const fallbackTypes = ["engine", "garage", "returns"] as const;

  return (
    <section
      id="before-you-order"
      className={styles.section}
      data-buying-theme={theme}
      aria-label={displayTitle}
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <p className={styles.label}>{data.label}</p>
            <p className={styles.title}><DisplayTitle title={displayTitle} /></p>
            <p className={styles.intro}>{data.intro}</p>
          </div>
          {artwork.header && <ThemeArtworkImage source={artwork.header} className={styles.headerArt} sizes="(max-width: 900px) 100vw, 40vw" />}
        </header>

        <div className={styles.layout}>
          <section className={`${styles.card} ${styles.cost}`} aria-labelledby={`${headingPrefix}-1`}>
            <div className={styles.cardHeading}>
              <span className={styles.costIcon} aria-hidden="true">£</span>
              <h2 id={`${headingPrefix}-1`}>{cost.heading}</h2>
            </div>
            <PriceAnswer rows={rows} subject={subject} />
            <Copy section={cost} includeAfter={false} />
            <div className={styles.tableRegion} role="region" aria-label={`${subject} selected engine starting prices`} tabIndex={0}>
              <table className={styles.table}>
                <thead><tr><th scope="col">Engine</th><th scope="col">Used from</th><th scope="col" className={styles.reconditionedHeader}>Reconditioned from</th></tr></thead>
                <tbody>{rows.map((row) => <tr key={row.id}>
                  <th scope="row">{row.stage === "live" && row.href ? <Link href={row.href}>{row.label}</Link> : row.label}</th>
                  <td>{gbp.format(row.used)}</td>
                  <td>{gbp.format(row.reconditioned)}</td>
                </tr>)}</tbody>
              </table>
            </div>
            <p className={styles.note}>Guide prices updated {priceGuide.updated}. {data.summaryGuide.footnote}</p>
            <Copy section={{ ...cost, paragraphs: [], listLabel: undefined, items: undefined }} />
          </section>

          <div className={styles.stack}>
            {rightSections.map((section, index) => (
              <section className={`${styles.card} ${styles.side}`} key={section.heading} aria-labelledby={`${headingPrefix}-${index + 2}`}>
                {sideArtwork[index]
                  ? <ThemeArtworkImage source={sideArtwork[index]!} className={styles.sideArt} sizes="96px" />
                  : <span className={`${styles.sideArt} ${styles.fallbackArt}`} aria-hidden="true"><FallbackArtwork type={fallbackTypes[index]} /></span>}
                <div className={styles.sideCopy}>
                  <h2 id={`${headingPrefix}-${index + 2}`}>{section.heading}</h2>
                  <Copy section={section} />
                </div>
              </section>
            ))}
          </div>
        </div>

        <p className={styles.disclaimer}><span className={styles.info} aria-hidden="true">i</span>{data.closingNote}</p>
      </div>
    </section>
  );
}
