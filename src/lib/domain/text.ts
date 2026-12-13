/** Normalise text so a quote can be matched against its passage despite whitespace, quote marks or case. */
export function normalize(s: string): string {
  return s
    .normalize("NFKC")
    .replace(/[‘’‚‛]/g, "'")
    .replace(/[“”„‟]/g, '"')
    .replace(/[‐-―]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** True only when the quote appears word for word in the passage. Short fragments are rejected. */
export function quoteIsInPassage(quote: string, passage: string): boolean {
  const q = normalize(quote).replace(/^["'.…\s]+|["'.…\s]+$/g, "");
  if (q.length < 12) return false;
  return normalize(passage).includes(q);
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?;])\s+(?=[A-Z0-9(“"'])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

const STOP = new Set("the a an and or of to in on for with by at is are be was were this that it as from your you our we any all not may will shall".split(" "));
/** Plain words, for Postgres full-text search: it stems them itself, the same way it stemmed the documents. */
export function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w));
}
/** Words with plural endings cut, for the offline stand-in. Never feed these to to_tsquery: "fees" becomes "fe". */
export function keywords(text: string): string[] {
  return words(text).map((w) => w.replace(/(ies|es|s)$/, (m) => (m === "ies" ? "y" : "")));
}
