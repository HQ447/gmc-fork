import { useId } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./BrandBuyingSections.module.css";
import type { BrandBeforeYouOrder, BrandRolloutPriceGuide } from "@/lib/brandRollout";
import { capitalizeTitleWords, formatEngineConditionText, formatMercedesModelName } from "@/lib/presentation";

type PriceGuide = BrandRolloutPriceGuide;
type BuyingData = BrandBeforeYouOrder;
type ThemeArtwork = { light: string; dark: string };
type Artwork = {
  header?: ThemeArtwork;
  engine?: ThemeArtwork;
  components?: ThemeArtwork;
  delivery?: ThemeArtwork;
  returns?: ThemeArtwork | null;
};
type SectionCopy = BuyingData["sections"][number];

export type HubBuyingApplication = {
  id: string;
  make: string;
  model: string;
  chassis: string;
  used: number | null;
  reconditioned: number | null;
  status: string;
};

export type HubBeforeYouOrderData = {
  subject: string;
  label: string;
  displayTitle: string;
  intro: string;
  sections: SectionCopy[];
  rows: HubBuyingApplication[];
  summaryIds: string[];
  footnote: string;
  closingNote: string;
  updated?: string;
};

type SharedProps = {
  artwork?: Artwork;
  theme?: "light" | "dark";
  brandLogo?: (make: string) => ReactNode;
  modelHref?: (make: string, model: string) => string | undefined;
  linkHubRows?: boolean;
  quoteLink?: ReactNode;
  quoteHref?: string;
};

type BrandBuyingSectionsProps = SharedProps & {
  data: BuyingData;
  priceGuide: PriceGuide;
  subject: string;
  allowCandidatePrices?: boolean;
  hubData?: never;
};

type HubBuyingSectionsProps = SharedProps & {
  hubData: HubBeforeYouOrderData;
  data?: never;
  priceGuide?: never;
  subject?: never;
  allowCandidatePrices?: never;
};

type BuyingSectionsProps = BrandBuyingSectionsProps | HubBuyingSectionsProps;

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const validPrice = (value: number | null): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

function ThemeArtworkImage({
  source,
  className,
  sizes,
  fit = "cover",
  children,
}: {
  source: ThemeArtwork;
  className: string;
  sizes: string;
  fit?: "cover" | "contain";
  children?: ReactNode;
}) {
  return (
    <div className={className} aria-hidden="true">
      <Image src={source.light} alt="" fill sizes={sizes} className={`${styles.lightImage} ${fit === "contain" ? styles.engineHeaderImage : ""}`} />
      <Image src={source.dark} alt="" fill sizes={sizes} className={`${styles.darkImage} ${fit === "contain" ? styles.engineHeaderImage : ""}`} />
      {children}
    </div>
  );
}

function PriceAnswer({ rows, subject, summaryText, hubMode, quoteLink }: {
  rows: SummaryRow[];
  subject: string;
  summaryText?: string;
  hubMode: boolean;
  quoteLink?: ReactNode;
}) {
  if (summaryText) return <p className={styles.answer}><LinkedCopy text={summaryText} /></p>;
  if (!rows.length) return hubMode
    ? <p className={styles.answer}>{formatEngineConditionText(`Request a quote for a replacement ${subject} engine for your exact vehicle:`)} {quoteLink ?? "Request a quote"}.</p>
    : null;

  const used = rows.map((row) => row.used).filter(validPrice);
  const reconditioned = rows.map((row) => row.reconditioned).filter(validPrice);
  const formatRange = (values: number[]) => {
    const low = Math.min(...values);
    const high = Math.max(...values);
    return low === high ? gbp.format(low) : `${gbp.format(low)} to ${gbp.format(high)}`;
  };

  if (hubMode) {
    const parts = [
      used.length ? `${formatRange(used)} for used engines` : null,
      reconditioned.length ? `${formatRange(reconditioned)} for reconditioned engines` : null,
    ].filter(Boolean);
    if (!parts.length) return <p className={styles.answer}>{formatEngineConditionText(`Request a quote for a replacement ${subject} engine for your exact vehicle:`)} {quoteLink ?? "Request a quote"}.</p>;
    return <p className={styles.answer}>{formatEngineConditionText(`Indicative starting prices for a replacement ${subject} engine are ${parts.join(" and ")} across the priced vehicle applications below.`)}</p>;
  }

  return (
    <p className={styles.answer}>
      {formatEngineConditionText(`The indicative starting prices for the ${rows.length} ${subject} engine families below range from ${formatRange(used)} for used engines and ${formatRange(reconditioned)} for reconditioned engines.`)}
    </p>
  );
}

type SummaryRow = {
  id: string;
  label: string;
  used: number | null;
  reconditioned: number | null;
  status: string;
  stage?: string;
  href?: string | null;
  make?: string;
  model?: string;
  chassis?: string;
};

function resolveSummary(data: BuyingData, priceGuide: PriceGuide, allowCandidatePrices: boolean): SummaryRow[] {
  const seen = new Set<string>();
  if ((!allowCandidatePrices && data.summaryGuide.rows.length !== 5) || (allowCandidatePrices && data.summaryGuide.rows.length > 5)) {
    throw new Error(allowCandidatePrices
      ? "A model buying summary can reference at most five price rows"
      : "The brand buying summary must reference exactly five price rows");
  }

  if (allowCandidatePrices && data.summaryGuide.rows.length === 0 && !data.summaryGuide.summaryText) {
    throw new Error("A quote-only buying summary requires source copy");
  }

  return data.summaryGuide.rows.map((reference) => {
    const row = priceGuide.rows.find((candidate) => candidate.id === reference.id);
    const allowedStatus = row?.status === "Approved" || (allowCandidatePrices && row?.status === "Candidate");
    if (
      seen.has(reference.id) ||
      !row ||
      !allowedStatus ||
      !validPrice(row.used) ||
      !validPrice(row.reconditioned)
    ) {
      throw new Error(`Invalid approved buying-summary price row: ${reference.id}`);
    }
    seen.add(reference.id);
    return { ...row, label: reference.label, used: row.used, reconditioned: row.reconditioned };
  });
}

function resolveHubSummary(data: HubBeforeYouOrderData): SummaryRow[] {
  if (data.summaryIds.length > 5 || new Set(data.summaryIds).size !== data.summaryIds.length) {
    throw new Error("A hub buying summary can reference at most five unique applications");
  }

  return data.summaryIds.map((id) => {
    const matches = data.rows.filter((row) => row.id === id);
    if (matches.length !== 1) throw new Error(`Invalid hub buying-summary application: ${id}`);
    const row = matches[0];
    return {
      ...row,
      label: row.model,
      used: row.status === "Approved" && validPrice(row.used) ? row.used : null,
      reconditioned: row.status === "Approved" && validPrice(row.reconditioned) ? row.reconditioned : null,
    };
  });
}

function LinkedCopy({ text, quoteHref = "#supplier-quote" }: { text: string; quoteHref?: string }) {
  const pieces = text.split(/(full engine price guide|engine family table|request a used or reconditioned engine quote|request quotes)/gi);
  return <>{pieces.map((piece, index) => {
    if (/^full engine price guide$/i.test(piece)) {
      return <Link key={index} href="#engine-price-guide">{piece}</Link>;
    }
    if (/^engine family table$/i.test(piece)) {
      return <Link key={index} href="#engine-family-table">{piece}</Link>;
    }
    if (/^(?:request quotes|request a used or reconditioned engine quote)$/i.test(piece)) {
      return <Link key={index} href={quoteHref}>{piece}</Link>;
    }
    return piece;
  })}</>;
}

function Copy({ section, includeAfter = true, quoteHref, paragraphClassName }: { section: SectionCopy; includeAfter?: boolean; quoteHref?: string; paragraphClassName?: string }) {
  return (
    <>
      {section.paragraphs.map((paragraph, index) => <p className={paragraphClassName} key={`paragraph-${index}`}><LinkedCopy text={paragraph} quoteHref={quoteHref} /></p>)}
      {section.listLabel && <p><strong>{formatEngineConditionText(section.listLabel)}</strong></p>}
      {section.items && <ul>{section.items.map((item) => <li key={item}>{formatEngineConditionText(item)}</li>)}</ul>}
      {includeAfter && section.after?.map((paragraph, index) => <p className={paragraphClassName} key={`after-${index}`}><LinkedCopy text={paragraph} quoteHref={quoteHref} /></p>)}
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

export default function BrandBuyingSections(props: BuyingSectionsProps) {
  const hubData = "hubData" in props ? props.hubData : undefined;
  const brandData = "data" in props ? props.data : undefined;
  const isHub = Boolean(hubData);
  const data = hubData ?? brandData!;
  const subject = hubData?.subject ?? ("subject" in props ? props.subject : undefined) ?? "";
  const artwork = props.artwork ?? {};
  const theme = props.theme;
  const linkHubRows = !isHub && props.linkHubRows === true;
  const quoteHref = props.quoteHref ?? (isHub ? "#reg-check" : "#supplier-quote");
  const quoteLink = props.quoteLink;

  if (data.sections.length !== 4) throw new Error("Before you order requires exactly four question sections");
  const rows = hubData
    ? resolveHubSummary(hubData)
    : resolveSummary(brandData!, props.priceGuide!, "allowCandidatePrices" in props ? props.allowCandidatePrices ?? false : false);
  const [cost, ...rightSections] = data.sections;
  const headingPrefix = `buying-${useId().replace(/:/g, "")}`;
  const displayTitle = capitalizeTitleWords(data.displayTitle.replace(/^Buying a (?=(?:Audi|MG)\b)/i, "Buying an "));
  const sideArtwork: Array<ThemeArtwork | null | undefined> = [artwork.components, artwork.delivery, artwork.returns];
  const fallbackTypes = ["engine", "garage", "returns"] as const;
  const summaryText = brandData?.summaryGuide.summaryText;
  const guideFootnote = hubData?.footnote ?? brandData?.summaryGuide.footnote ?? "";
  const guideNote = hubData
    ? guideFootnote
    : brandData?.summaryGuide.datePrefix === "none"
      ? guideFootnote
      : `Guide prices ${brandData?.summaryGuide.datePrefix ?? "updated"} ${props.priceGuide!.updated}. ${guideFootnote}`;

  const renderPrice = (row: SummaryRow, key: "used" | "reconditioned") => {
    const value = isHub
      ? row.status === "Approved" && validPrice(row[key]) ? row[key] : null
      : row[key];
    return value !== null ? gbp.format(value) : quoteLink ?? "Request a quote";
  };

  return (
    <section
      id="before-you-order"
      className={styles.section}
      data-buying-theme={theme}
      data-buying-scope={hubData ? "hub" : linkHubRows ? "model" : "brand"}
      aria-label={displayTitle}
    >
      <div className={styles.container}>
        <header className={`${styles.header} ${artwork.engine ? styles.headerHasEngine : ""} ${hubData ? styles.headerHubEngine : ""}`}>
          <div className={styles.headerCopy}>
            <p className={styles.label}>{capitalizeTitleWords(data.label)}</p>
            <p className={styles.title}><DisplayTitle title={displayTitle} /></p>
            <p className={styles.intro}>{data.intro}</p>
          </div>
          {artwork.header
            ? <ThemeArtworkImage source={artwork.header} className={`${styles.headerArt} ${artwork.engine ? styles.headerArtWithEngine : ""}`} sizes="(max-width: 900px) 100vw, 40vw">
                {artwork.engine && <ThemeArtworkImage source={artwork.engine} className={styles.headerEngineArtwork} sizes="(max-width: 900px) 45vw, 22vw" fit="contain" />}
              </ThemeArtworkImage>
            : artwork.engine && <div className={`${styles.headerArt} ${styles.headerArtHub}`} aria-hidden="true">
                <ThemeArtworkImage source={artwork.engine} className={styles.headerEngineArtwork} sizes="(max-width: 900px) 45vw, 22vw" fit="contain" />
              </div>}
        </header>

        <div className={styles.layout}>
          <section className={`${styles.card} ${styles.cost}`} aria-labelledby={`${headingPrefix}-1`}>
            <div className={styles.cardHeading}>
              <span className={styles.costIcon} aria-hidden="true">£</span>
              <h2 id={`${headingPrefix}-1`}>{formatEngineConditionText(capitalizeTitleWords(cost.heading))}</h2>
            </div>
            <PriceAnswer rows={rows} subject={subject} summaryText={summaryText} hubMode={isHub} quoteLink={quoteLink} />
            <Copy section={cost} includeAfter={false} quoteHref={quoteHref} />
            {rows.length > 0 && <div className={styles.tableRegion} role="region" aria-label={`${subject} ${isHub ? "vehicle application guide prices" : "selected engine starting prices"}`} tabIndex={0}>
              <table className={`${styles.table} ${isHub ? styles.hubTable : ""}`}>
                <thead><tr><th scope="col">{isHub ? "Vehicle application" : "Engine"}</th><th scope="col" aria-label="Used From"><span className="hidden sm:inline">Used From</span><span className="sm:hidden">Used<br />From</span></th><th scope="col" aria-label="Reconditioned From" className={styles.reconditionedHeader}><span className="hidden sm:inline">Reconditioned From</span><span className="sm:hidden">Reconditioned<br />From</span></th></tr></thead>
                <tbody>{rows.map((row) => {
                  const logo = isHub && row.make ? props.brandLogo?.(row.make) : null;
                  const modelHref = isHub && row.make && row.model ? props.modelHref?.(row.make, row.model) : undefined;
                  const engineHref = !isHub && row.href && (
                    (row.status === "Approved" && row.stage === "live") ||
                    linkHubRows
                  ) ? row.href : undefined;
                  const displayModel = formatMercedesModelName(capitalizeTitleWords(row.model ?? row.label), row.make);
                  return <tr key={row.id}>
                    <th scope="row">{isHub
                      ? <span className={styles.vehicleCell}>{logo && <span className={styles.vehicleLogo}>{logo}</span>}<span>{modelHref ? <Link href={modelHref}>{displayModel}</Link> : displayModel}{row.chassis && <small className={styles.chassis}>{row.chassis}</small>}</span></span>
                      : engineHref ? <Link href={engineHref}>{row.label}</Link> : row.label}</th>
                    <td>{renderPrice(row, "used")}</td>
                    <td>{renderPrice(row, "reconditioned")}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>}
            {rows.length > 0 && <p className={styles.note}>{guideNote}</p>}
            <Copy section={{ ...cost, paragraphs: [], listLabel: undefined, items: undefined }} paragraphClassName={isHub ? styles.afterTableCopy : undefined} quoteHref={quoteHref} />
          </section>

          <div className={styles.stack}>
            {rightSections.map((section, index) => (
              <section className={`${styles.card} ${styles.side} ${sideArtwork[index] === null ? styles.sideNoArt : ""}`} key={section.heading} aria-labelledby={`${headingPrefix}-${index + 2}`}>
                {sideArtwork[index] === null ? null : sideArtwork[index]
                  ? <ThemeArtworkImage source={sideArtwork[index]!} className={styles.sideArt} sizes="96px" />
                  : <span className={`${styles.sideArt} ${styles.fallbackArt}`} aria-hidden="true"><FallbackArtwork type={fallbackTypes[index]} /></span>}
                <div className={styles.sideCopy}>
                  <h2 id={`${headingPrefix}-${index + 2}`}>{formatEngineConditionText(capitalizeTitleWords(section.heading))}</h2>
                  <Copy section={section} quoteHref={quoteHref} />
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
