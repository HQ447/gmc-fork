import Link from "next/link";
import type { ReactNode } from "react";

function inlineMarkdown(value: string): ReactNode[] {
  const tokens = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;
  const result: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokens.exec(value)) !== null) {
    if (match.index > lastIndex) result.push(value.slice(lastIndex, match.index));
    if (match[1] !== undefined) {
      const href = match[2];
      result.push(/^https?:\/\//i.test(href)
        ? <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900">{match[1]}</a>
        : <Link key={key++} href={href} className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-2 hover:text-primary-900">{match[1]}</Link>);
    } else if (match[3] !== undefined) result.push(<strong key={key++}>{match[3]}</strong>);
    else if (match[4] !== undefined) result.push(<code key={key++} className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em]">{match[4]}</code>);
    else if (match[5] !== undefined) result.push(<em key={key++}>{match[5]}</em>);
    lastIndex = tokens.lastIndex;
  }
  if (lastIndex < value.length) result.push(value.slice(lastIndex));
  return result;
}

function tableCells(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function isTableDivider(line: string) {
  return line.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function isBlockStart(lines: string[], index: number) {
  const line = lines[index] ?? "";
  return /^(#{1,6})\s/.test(line) || /^\s*(?:[-*+]\s+|\d+\.\s+)/.test(line) || /^>\s?/.test(line) || /^\s*([-*_]\s*){3,}$/.test(line) || (line.includes("|") && isTableDivider(lines[index + 1] ?? ""));
}

export default function MarkdownArticle({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;
  let key = 0;
  let skippedDocumentTitle = false;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      index += 1;
      if (heading[1].length === 1 && !skippedDocumentTitle) { skippedDocumentTitle = true; continue; }
      const level = Math.min(heading[1].length, 4);
      const content = inlineMarkdown(heading[2]);
      if (level === 2) blocks.push(<h2 key={key++} className="mb-3 mt-9 border-b border-slate-100 pb-2 text-2xl font-bold tracking-tight text-ink-900">{content}</h2>);
      else if (level === 3) blocks.push(<h3 key={key++} className="mb-3 mt-7 text-xl font-semibold text-ink-900">{content}</h3>);
      else if (level === 4) blocks.push(<h4 key={key++} className="mb-2 mt-5 text-lg font-semibold text-ink-900">{content}</h4>);
      else blocks.push(<h5 key={key++} className="mb-2 mt-4 font-semibold text-ink-900">{content}</h5>);
      continue;
    }

    if (line.includes("|") && isTableDivider(lines[index + 1] ?? "")) {
      const headers = tableCells(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim().includes("|")) rows.push(tableCells(lines[index++]));
      blocks.push(<div key={key++} className="my-6 overflow-x-auto rounded-xl border border-slate-200"><table className="min-w-full border-collapse text-left text-sm"><thead className="bg-slate-50"><tr>{headers.map((cell, cellIndex) => <th key={cellIndex} className="border-b border-slate-200 px-4 py-3 font-semibold text-ink-900">{inlineMarkdown(cell)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex} className="odd:bg-white even:bg-slate-50/60">{headers.map((_, cellIndex) => <td key={cellIndex} className="border-b border-slate-100 px-4 py-3 align-top leading-6 text-ink-700">{inlineMarkdown(row[cellIndex] ?? "")}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    if (/^\s*(?:[-*+]\s+)/.test(lines[index])) {
      const items: string[] = [];
      while (index < lines.length && /^\s*(?:[-*+]\s+)/.test(lines[index])) items.push(lines[index++].replace(/^\s*(?:[-*+]\s+)/, ""));
      blocks.push(<ul key={key++} className="mb-6 ml-6 list-disc space-y-2 text-base leading-7 text-ink-700">{items.map((item, itemIndex) => <li key={itemIndex} className="pl-1">{inlineMarkdown(item)}</li>)}</ul>);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(lines[index])) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) items.push(lines[index++].replace(/^\s*\d+\.\s+/, ""));
      blocks.push(<ol key={key++} className="mb-6 ml-6 list-decimal space-y-2 text-base leading-7 text-ink-700">{items.map((item, itemIndex) => <li key={itemIndex} className="pl-1">{inlineMarkdown(item)}</li>)}</ol>);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) quote.push(lines[index++].trim().replace(/^>\s?/, ""));
      blocks.push(<blockquote key={key++} className="my-5 border-l-4 border-primary-300 pl-4 text-ink-700">{inlineMarkdown(quote.join(" "))}</blockquote>);
      continue;
    }

    if (/^\s*([-*_]\s*){3,}$/.test(line)) { index += 1; continue; }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines, index)) paragraph.push(lines[index++].trim());
    blocks.push(<p key={key++} className="mb-5 text-base leading-8 text-ink-700">{inlineMarkdown(paragraph.join(" "))}</p>);
  }

  return <div className="markdown-article">{blocks}</div>;
}
