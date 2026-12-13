// Vercel refuses request bodies over 4.5 MB, so files stay under that with room for the form around them.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_PAGES = 50;
export const MAX_DOCUMENTS = 20;
/** All stored files together, every version included. */
export const MAX_STORAGE_BYTES = 100 * 1024 * 1024;
/** Costly actions per person in any 24 hours. */
export const DAILY_LIMITS = { question: 50, upload: 30, explain: 100, export: 10 } as const;
export type Allowance = keyof typeof DAILY_LIMITS;
export const PDF = "application/pdf";
export const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const ACCEPTED = [PDF, DOCX];

/** PDF or Word, by reported type or, when a browser reports none (some phones and PCs), by file name. */
export function acceptedType(f: { name: string; type: string }): string | null {
  if (ACCEPTED.includes(f.type)) return f.type;
  const name = f.name.toLowerCase();
  if (f.type && f.type !== "application/octet-stream") return null;
  return name.endsWith(".pdf") ? PDF : name.endsWith(".docx") ? DOCX : null;
}

/** What the bytes really are: a PDF starts with %PDF, a .docx is a zip. Never trust the name alone. */
export function sniffType(head: Uint8Array, name: string): string | null {
  const ascii = String.fromCharCode(...head.slice(0, 5));
  if (ascii.startsWith("%PDF-")) return PDF;
  if (ascii.startsWith("PK\u0003\u0004") && name.toLowerCase().endsWith(".docx")) return DOCX;
  return null;
}
