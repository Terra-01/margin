const NOISE = new Set(["pdf", "docx", "doc", "copy", "final", "signed", "scan", "the", "and", "of", "v1", "v2", "v3", "new", "draft"]);
const tokens = (s: string) =>
  new Set((s.toLowerCase().replace(/\.[a-z0-9]+$/, "").match(/[a-z]+/g) ?? []).filter((t) => t.length > 2 && !NOISE.has(t)));

/** How alike two names are, ignoring years, version marks and file extensions (0–1). */
export function nameSimilarity(a: string, b: string): number {
  const A = tokens(a);
  const B = tokens(b);
  if (A.size === 0 || B.size === 0) return 0;
  let shared = 0;
  for (const t of A) if (B.has(t)) shared++;
  return shared / Math.min(A.size, B.size);
}

/** The existing document a new upload most likely replaces or amends, if any. */
export function findLikelyMatch<T extends { title: string; kind: string }>(fileName: string, kind: string, docs: T[]): T | null {
  let best: T | null = null;
  let bestScore = 0;
  for (const d of docs) {
    const score = nameSimilarity(fileName, d.title) + (d.kind === kind && kind !== "other" ? 0.15 : 0);
    if (score > bestScore) {
      best = d;
      bestScore = score;
    }
  }
  return bestScore >= 0.6 ? best : null;
}
