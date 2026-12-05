import type { BrandPageData } from "@/lib/brand";
import type { BrandRolloutPriceGuide } from "@/lib/brandRollout";
import Icon from "../Icon";
import Link from "next/link";
import { capitalizeTitleWords, formatEngineConditionText } from "@/lib/presentation";

type Data = BrandPageData["priceGuide"];
type ApprovedGuide = BrandRolloutPriceGuide;
type DisplayRow = { id: string; family: string; used: string; recon: string; note: string; href?: string | null };

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const formatApprovedPrice = (value: number | null, status: string) =>
  status === "Approved" && typeof value === "number" && Number.isFinite(value) && value > 0
    ? gbp.format(value)
    : "Request a quote";

const normalizedFamily = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

function primaryEngineCode(value: string): string | undefined {
  // A slash or list means the existing row may cover multiple configurations;
  // retain it as quote-only until those scopes are reconciled explicitly.
  if (/[\/,;:]|\b(?:and|or)\b/i.test(value)) return undefined;
  return value.match(/^([a-z]{1,5}\d{1,4}[a-z0-9]*)\b/i)?.[1].toLowerCase();
}

function PriceValue({ value }: { value?: string }) {
  const text = value || "—";
  if (/request\s+a\s+quote/i.test(text)) {
    return <Link href="#supplier-quote" className="font-normal text-ink-700 no-underline transition hover:text-ink-700 dark:text-white/75 dark:hover:text-white">{text}</Link>;
  }
  return <>{text}</>;
}

function PriceTable({ columns, rows }: { columns: string[]; rows: DisplayRow[] }) {
  return (
    <div className="max-h-[300px] overflow-auto overscroll-auto rounded-xl border border-line dark:border-white/10 dark:bg-[#0a1120] lg:max-h-[286px]">
      <table className="min-w-[650px] w-full border-collapse text-left">
        <thead className="sticky top-0 z-10 bg-navy-900 text-white shadow-[0_2px_0_rgba(11,18,38,0.18)] dark:bg-[#132642]">
          <tr>{columns.map((column) => <th key={column} className="px-4 py-3 text-[12px] font-bold">{formatEngineConditionText(capitalizeTitleWords(column === "Note" ? "Application note" : column))}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 ? "bg-[#f5f7fb] dark:bg-white/[0.035]" : "bg-white dark:bg-[#0b1727]"}>
              <td className="border-t border-line px-4 py-2.5 text-[12.5px] font-extrabold text-ink-900 dark:border-white/10 dark:text-white/90">
                {row.href ? <Link href={row.href} className="underline decoration-primary-300 underline-offset-2 hover:text-primary-700 dark:decoration-primary-400 dark:hover:text-primary-300">{row.family}</Link> : row.family}
              </td>
              <td className="border-t border-line px-4 py-2.5 text-[12.5px] text-ink-700 dark:border-white/10 dark:text-white/80"><PriceValue value={row.used} /></td>
              <td className="border-t border-line px-4 py-2.5 text-[12.5px] text-ink-700 dark:border-white/10 dark:text-white/80"><PriceValue value={row.recon} /></td>
              <td className="border-t border-line px-4 py-2.5 text-[12px] text-ink-500 dark:border-white/10 dark:text-white/60">{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BrandPriceGuide({ data, brand, approvedGuide, existingRows }: {
  data: Data;
  brand: string;
  approvedGuide?: ApprovedGuide;
  existingRows?: Data["rows"];
}) {
  const candidateNames = new Set(approvedGuide?.rows.map((row) => normalizedFamily(row.engine)) ?? []);
  const candidateCodes = new Set(
    approvedGuide?.rows.map((row) => primaryEngineCode(row.engine)).filter((code): code is string => Boolean(code)) ?? [],
  );
  const preservedRows: DisplayRow[] = (existingRows ?? []).flatMap((row, index) => {
    const family = String(row.family ?? "").trim();
    const familyCode = primaryEngineCode(family);
    if (!family || candidateNames.has(normalizedFamily(family)) || (familyCode && candidateCodes.has(familyCode))) return [];
    return [{
      id: `existing-${index}-${normalizedFamily(family)}`,
      family,
      used: "Request a quote",
      recon: "Request a quote",
      note: "Confirm the exact engine code and application with your supplier.",
      href: null,
    }];
  });

  const rows: DisplayRow[] = approvedGuide
    ? [
        ...approvedGuide.rows.map((row) => ({
        id: row.id,
        family: row.engine,
        used: formatApprovedPrice(row.used, row.status),
        recon: formatApprovedPrice(row.reconditioned, row.status),
        note: row.note,
        href: row.status === "Approved" && row.stage === "live" ? row.href : null,
        })),
        ...preservedRows,
      ]
    : data.rows.map((row, index) => ({ id: `${row.family}-${index}`, ...row }));
  const columns = approvedGuide
    ? ["Engine family", "Used From", "Reconditioned From", "Application note"]
    : data.columns.map((column) => column === "Note" ? "Application note" : column);
  const title = approvedGuide?.heading ?? `${brand} replacement engine price guide`;
  const description = approvedGuide?.intro ?? `${data.description} Your supplier confirms the final quote.`;
  const note = approvedGuide?.footnote ?? data.note;

  return (
    <section id="engine-price-guide" className="bg-[#f4f7fb] py-5 dark:bg-[#070c18] sm:py-8">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <h2 className="text-[24px] font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-[28px]">{title}</h2>
        <p className="mt-1.5 text-[13px] text-ink-500 dark:text-white/65">{description}</p>
        <div className="mt-4 grid gap-5 sm:mt-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,0.9fr)] lg:items-start">
          <PriceTable columns={columns} rows={rows} />
          <aside className="navy-panel flex flex-col rounded-xl p-5 text-white lg:h-[286px]">
            <div className="flex h-[132px] items-center justify-center sm:h-[148px]"><img src={data.image} alt={`${brand} replacement engine`} loading="lazy" className="h-full w-full object-contain" /></div>
            <div className="mt-auto pt-3"><div className="flex items-center gap-2"><Icon name="info" className="h-6 w-6 text-primary-400" /><h3 className="text-[19px] font-extrabold">Confirm Your Quote</h3></div>
            <p className="mt-2 text-[12px] leading-relaxed text-white/75">Ask what is included, whether fitting or delivery costs extra, and which supplier terms apply.</p>
            </div>
          </aside>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-500 dark:text-white/55 sm:mt-4">{approvedGuide ? note : `${note} Specification, condition and service requirements affect the final quote.`}</p>
      </div>
    </section>
  );
}
