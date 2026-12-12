export type SourceBlock = { page: number | null; text: string; heading?: string | null };
export type Chunk = { index: number; page: number | null; heading: string | null; text: string };

const NUMBERED_HEADING = /^((section|clause|part|schedule|article|chapter)\s+[\w.]+\b.*|\d+(\.\d+)*\.?\s+[A-Z][^.;:]{1,80})$/i;
const CLAUSE_START = /^(\(?[0-9]{1,3}(\.[0-9]+)*[.)]?|\([a-z]{1,3}\)|[a-z]\))\s/i;

/** A heading is a short line with no closing punctuation that names a section. */
export function isHeading(line: string, firstOnPage = false, nextLine = ""): boolean {
  const l = line.trim();
  if (!l || l.length > 90 || /[.;:,]$/.test(l) || !/^[A-Z0-9]/.test(l)) return false;
  // the next line carries on the same sentence, so this is a wrapped line, not a heading
  if (/^[a-z$€£%(]/.test(nextLine.trim())) return false;
  const words = l.split(/\s+/).length;
  if (NUMBERED_HEADING.test(l)) return words <= 8 && !l.includes(",");
  if (/^[A-Z][A-Z0-9 ,'&\-]{3,80}$/.test(l)) return true;
  return firstOnPage && words <= 8;
}

/** Turn a page of text lines into paragraphs and headings, in order. */
export function paragraphs(text: string): { heading?: string; text?: string }[] {
  const out: { heading?: string; text?: string }[] = [];
  let cur: string[] = [];
  const push = () => {
    if (cur.length) out.push({ text: cur.join(" ").replace(/\s+/g, " ").trim() });
    cur = [];
  };
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  lines.forEach((line, i) => {
    if (!line) return push();
    if (isHeading(line, out.length === 0 && cur.length === 0 && i < 2, lines[i + 1] ?? "")) {
      push();
      out.push({ heading: line });
      return;
    }
    const last = cur[cur.length - 1];
    if (last && ((/[.;:!?]$/.test(last) && /^[A-Z0-9(“"]/.test(line)) || CLAUSE_START.test(line))) push();
    cur.push(line);
  });
  push();
  return out;
}

/**
 * Split document text into passages of roughly 60–220 words that never cross a page.
 * Each passage remembers the nearest heading above it; headings are not repeated inside the text.
 */
export function chunkBlocks(blocks: SourceBlock[], maxWords = 220, minWords = 60): Chunk[] {
  const out: Chunk[] = [];
  let heading: string | null = null;
  for (const block of blocks) {
    if (block.heading) heading = block.heading.trim();
    let buf: string[] = [];
    let words = 0;
    let bufHeading = heading;
    const flush = () => {
      const text = buf.join(" ").trim();
      if (text) out.push({ index: out.length, page: block.page, heading: bufHeading, text });
      buf = [];
      words = 0;
      bufHeading = heading;
    };
    for (const p of paragraphs(block.text)) {
      if (p.heading) {
        if (words > 0) flush();
        heading = p.heading;
        bufHeading = heading;
        continue;
      }
      const para = p.text!;
      const w = para.split(" ").length;
      if (words + w > maxWords && words >= minWords) flush();
      if (w > maxWords) {
        for (const s of para.split(/(?<=[.!?;])\s+/)) {
          const sw = s.split(" ").length;
          if (words + sw > maxWords && words > 0) flush();
          buf.push(s);
          words += sw;
        }
        continue;
      }
      buf.push(para);
      words += w;
    }
    flush();
  }
  return out;
}

/** Pages with almost no text are almost always a scan or photo. A short letter is not: judge per page, not by total. */
export function looksScanned(pages: string[]): boolean {
  const chars = pages.join("").replace(/\s/g, "").length;
  return chars / Math.max(pages.length, 1) < 40;
}
