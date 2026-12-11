export type SourceBlock = { page: number | null; text: string; heading?: string | null };
export type Chunk = { index: number; page: number | null; heading: string | null; text: string };

const HEADING = /^((section|clause|part|schedule|article)\s+[\w.]+\b.*|\d+(\.\d+)*\.?\s+[A-Z][^.]{1,80}|[A-Z][A-Z0-9 ,'&\-]{3,80})$/;
const isHeading = (line: string) => line.length <= 90 && HEADING.test(line.trim()) && !/[.;:]$/.test(line.trim());

/**
 * Split document text into passages of roughly 80–260 words that never cross a page,
 * each remembering the nearest heading above it.
 */
export function chunkBlocks(blocks: SourceBlock[], maxWords = 260, minWords = 80): Chunk[] {
  const out: Chunk[] = [];
  let heading: string | null = null;
  for (const block of blocks) {
    if (block.heading) heading = block.heading.trim();
    const paras = block.text
      .split(/\n\s*\n|(?<=[.;:])\s*\n(?=\s*[A-Z0-9(])/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    let buf: string[] = [];
    let words = 0;
    const flush = () => {
      const text = buf.join(" ").trim();
      if (text) out.push({ index: out.length, page: block.page, heading, text });
      buf = [];
      words = 0;
    };
    for (const p of paras) {
      if (isHeading(p)) {
        if (words >= minWords) flush();
        heading = p;
        buf.push(p);
        continue;
      }
      const w = p.split(" ").length;
      if (words + w > maxWords && words >= minWords) flush();
      if (w > maxWords) {
        // a very long paragraph: split on sentence boundaries
        let part: string[] = [];
        let pw = 0;
        for (const s of p.split(/(?<=[.!?;])\s+/)) {
          const sw = s.split(" ").length;
          if (pw + sw > maxWords && pw > 0) {
            buf.push(part.join(" "));
            flush();
            part = [];
            pw = 0;
          }
          part.push(s);
          pw += sw;
        }
        buf.push(part.join(" "));
        words += pw;
        continue;
      }
      buf.push(p);
      words += w;
    }
    flush();
  }
  return out;
}

/** A page with almost no text is almost always a scan or photo. */
export function looksScanned(pages: string[]): boolean {
  const chars = pages.join("").replace(/\s/g, "").length;
  return chars < 200 || chars / Math.max(pages.length, 1) < 40;
}
