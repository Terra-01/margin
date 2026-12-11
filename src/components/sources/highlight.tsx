/** Render text with the quoted part marked. Matching tolerates whitespace and quote-mark differences. */
export function Highlighted({ text, quote }: { text: string; quote?: string }) {
  if (!quote) return <>{text}</>;
  const words = quote.replace(/[“”"']/g, " ").trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return <>{text}</>;
  const re = new RegExp(words.join("[\\s“”\"']+"), "i");
  const m = re.exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {text.slice(0, m.index)}
      <mark className="quote">{m[0]}</mark>
      {text.slice(m.index + m[0].length)}
    </>
  );
}
