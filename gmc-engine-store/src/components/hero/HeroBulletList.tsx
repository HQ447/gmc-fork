"use client";

import Link from "next/link";
import Icon from "../Icon";
import { capitalizeTitleWords, formatEngineConditionText, formatMercedesModelName } from "@/lib/presentation";

type LabelLink = string | { href: string; text?: string };

type Props = {
  items?: string[];
  label: string;
  className?: string;
  textClassName: string;
  expandParentheticals?: boolean;
  labelLinks?: Record<string, LabelLink>;
  labelHighlights?: Record<string, string>;
  labelLinkClassName?: string;
};

function splitBullet(text: string): { label?: string; detail: string } {
  const content = text.replace(/^\s*[-*+]\s+/, "");
  const markdownLabel = content.match(/^\*\*(.+?):\*\*\s*(.*)$/) ?? content.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
  if (markdownLabel) return { label: markdownLabel[1], detail: markdownLabel[2] };

  const plainLabel = content.match(/^([^:]+):\s*(.*)$/);
  if (plainLabel) return { label: plainLabel[1], detail: plainLabel[2] };

  return { detail: content };
}

function splitParenthetical(text: string): { main: string; extra?: string } {
  const start = text.indexOf("(");
  if (start < 0) return { main: text };
  return { main: text.slice(0, start).trimEnd(), extra: text.slice(start) };
}

export default function HeroBulletList({ items, label, className = "", textClassName, expandParentheticals = false, labelLinks, labelHighlights, labelLinkClassName = "text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300" }: Props) {
  if (!items?.length) return null;

  return (
    <ul aria-label={label} className={`space-y-1 ${className}`}>
      {items.map((text, index) => {
        const bullet = splitBullet(text);
        const formattedDetail = formatEngineConditionText(bullet.detail);
        const detail = expandParentheticals ? splitParenthetical(formattedDetail) : { main: formattedDetail };
        const labelLink = bullet.label ? labelLinks?.[bullet.label] : undefined;
        const labelHref = typeof labelLink === "string" ? labelLink : labelLink?.href;
        const linkedText = typeof labelLink === "string" ? bullet.label : labelLink?.text ?? bullet.label;
        const highlightText = bullet.label ? labelHighlights?.[bullet.label] ?? (typeof labelLink === "object" ? labelLink?.text : undefined) : undefined;
        const displayLabel = bullet.label ? formatMercedesModelName(capitalizeTitleWords(bullet.label)) : undefined;
        const copy = (value: string) => (
          <>
            {bullet.label && (
              <strong className="font-bold">
                {labelHref && linkedText && bullet.label.startsWith(linkedText) ? (
                  <>
                    <Link href={labelHref} className={`no-underline hover:no-underline focus-visible:underline focus-visible:outline-none ${labelLinkClassName}`}>{formatMercedesModelName(linkedText)}</Link>
                    {formatMercedesModelName(bullet.label.slice(linkedText.length))}
                  </>
                ) : highlightText && bullet.label.toLowerCase().startsWith(highlightText.toLowerCase()) ? (
                  <><span className="text-primary-600 dark:text-primary-400">{formatMercedesModelName(highlightText)}</span>{formatMercedesModelName(bullet.label.slice(highlightText.length))}</>
                ) : displayLabel}
                :
              </strong>
            )}
            {bullet.label ? ` ${formatEngineConditionText(value)}` : formatEngineConditionText(value)}
          </>
        );

        if (detail.extra) {
          return (
            <li key={`${index}-${text}`} className={textClassName}>
              <details
                className="model-hero-bullet-disclosure"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") event.currentTarget.open = true;
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-within")) event.currentTarget.open = false;
                }}
                onBlur={(event) => {
                  const disclosure = event.currentTarget;
                  requestAnimationFrame(() => {
                    if (!disclosure.matches(":focus-within") && !disclosure.matches(":hover")) disclosure.open = false;
                  });
                }}
                onToggle={(event) => {
                  const disclosure = event.currentTarget;
                  if (!disclosure.open && disclosure.matches(":hover") && window.matchMedia("(hover: hover)").matches) {
                    disclosure.open = true;
                  }
                }}
              >
                <summary className="model-hero-bullet-summary flex min-w-0 cursor-default list-none items-start gap-1.5 rounded-sm">
                  <Icon name="chevron-right" className="mt-[4px] h-3.5 w-3.5 shrink-0 text-primary-400" />
                  <span className="min-w-0">{copy(detail.main)}</span>
                </summary>
                <span className="model-hero-bullet-detail">{detail.extra}</span>
              </details>
            </li>
          );
        }

        return (
          <li key={`${index}-${text}`} className={`flex items-start gap-1.5 ${textClassName}`}>
            <Icon name="chevron-right" className="mt-[4px] h-3.5 w-3.5 shrink-0 text-primary-400" />
            <span className="min-w-0">{copy(bullet.detail)}</span>
          </li>
        );
      })}
    </ul>
  );
}
