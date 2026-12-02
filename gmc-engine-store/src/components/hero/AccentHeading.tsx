export default function AccentHeading({ text, accentClassName }: { text: string; accentClassName: string }) {
  const match = /Used\s*&\s*Reconditioned/i.exec(text);
  if (!match || match.index === undefined) return <>{text}</>;

  const before = text.slice(0, match.index);
  const highlighted = text.slice(match.index, match.index + match[0].length);
  const after = text.slice(match.index + match[0].length);

  return <>{before}<span className={accentClassName}>{highlighted}</span>{after}</>;
}
