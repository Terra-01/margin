/** Reciprocal rank fusion: merge several ranked id lists into one. */
export function fuse(lists: string[][], k = 60, limit = 12): string[] {
  const score = new Map<string, number>();
  for (const list of lists) list.forEach((id, i) => score.set(id, (score.get(id) ?? 0) + 1 / (k + i + 1)));
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id]) => id);
}
