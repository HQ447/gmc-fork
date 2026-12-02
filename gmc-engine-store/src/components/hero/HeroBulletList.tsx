import Icon from "../Icon";

type Props = {
  items?: string[];
  label: string;
  className?: string;
  textClassName: string;
};

function splitBullet(text: string): { label?: string; detail: string } {
  const content = text.replace(/^\s*[-*+]\s+/, "");
  const markdownLabel = content.match(/^\*\*(.+?):\*\*\s*(.*)$/) ?? content.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
  if (markdownLabel) return { label: markdownLabel[1], detail: markdownLabel[2] };

  const plainLabel = content.match(/^([^:]+):\s*(.*)$/);
  if (plainLabel) return { label: plainLabel[1], detail: plainLabel[2] };

  return { detail: content };
}

export default function HeroBulletList({ items, label, className = "", textClassName }: Props) {
  if (!items?.length) return null;

  return (
    <ul aria-label={label} className={`space-y-1 ${className}`}>
      {items.map((text, index) => {
        const bullet = splitBullet(text);
        return (
          <li key={`${index}-${text}`} className={`flex items-start gap-1.5 text-[11px] leading-[1.4] sm:text-[12px] ${textClassName}`}>
            <Icon name="chevron-right" className="mt-[1px] h-3.5 w-3.5 shrink-0 text-primary-400" />
            <span className="min-w-0">
              {bullet.label && <strong className="font-bold">{bullet.label}:</strong>}
              {bullet.label ? ` ${bullet.detail}` : bullet.detail}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
