import "server-only";
import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import type { SourceBlock } from "../domain/chunk";
import { DOCX, PDF } from "../limits";

export type Extracted = { blocks: SourceBlock[]; pageCount: number | null; pageTexts: string[] };

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();

export async function extract(buf: Buffer, mimeType: string): Promise<Extracted> {
  if (mimeType === PDF) {
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    return { blocks: text.map((t, i) => ({ page: i + 1, text: t })), pageCount: totalPages, pageTexts: text };
  }
  if (mimeType === DOCX) {
    // Word files have no pages: keep headings, and group paragraphs under them.
    const { value } = await mammoth.convertToHtml({ buffer: buf });
    const blocks: SourceBlock[] = [];
    let current: SourceBlock = { page: null, heading: null, text: "" };
    for (const m of value.matchAll(/<(h[1-6]|p|li|td)[^>]*>([\s\S]*?)<\/\1>/g)) {
      const text = decode(m[2]);
      if (!text) continue;
      if (m[1].startsWith("h")) {
        if (current.text.trim()) blocks.push(current);
        current = { page: null, heading: text, text: "" };
      } else current.text += text + "\n\n";
    }
    if (current.text.trim()) blocks.push(current);
    return { blocks, pageCount: null, pageTexts: blocks.map((b) => b.text) };
  }
  throw new Error(`Unsupported file type: ${mimeType}`);
}
