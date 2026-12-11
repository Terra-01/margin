import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { ai } from "../ai";
import { db } from "../db";
import { keywords } from "../domain/text";
import { fuse } from "../domain/rank";
import { toVector } from "../vector";

/**
 * Hybrid search over the user's active, ready passages: meaning (pgvector) plus words (full-text),
 * merged with reciprocal rank fusion. Only ever touches the caller's own rows.
 */
export async function retrieve(userId: string, question: string, scopeDocumentId: string | null, limit = 12) {
  const [qv] = await ai().embed([question]);
  const scope = scopeDocumentId ? Prisma.sql`AND p."documentId" = ${scopeDocumentId}` : Prisma.empty;
  const base = Prisma.sql`FROM "Passage" p JOIN "DocumentVersion" v ON v."id" = p."versionId"
    WHERE p."userId" = ${userId} AND v."active" = true AND v."status" = 'ready' ${scope}`;

  const byMeaning = await db.$queryRaw<{ id: string }[]>`SELECT p."id" ${base} AND p."embedding" IS NOT NULL
    ORDER BY p."embedding" <=> ${toVector(qv)}::vector LIMIT 24`;

  const terms = [...new Set(keywords(question))].slice(0, 12);
  const byWords = terms.length
    ? await db.$queryRaw<{ id: string }[]>`SELECT p."id" ${base} AND p."tsv" @@ to_tsquery('english', ${terms.join(" | ")})
        ORDER BY ts_rank(p."tsv", to_tsquery('english', ${terms.join(" | ")})) DESC LIMIT 24`
    : [];

  const ids = fuse([byMeaning.map((r) => r.id), byWords.map((r) => r.id)], 60, limit);
  const rows = await db.passage.findMany({ where: { id: { in: ids }, userId }, include: { document: true, version: true } });
  const order = new Map(ids.map((id, i) => [id, i]));
  return rows.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
}
export type Retrieved = Awaited<ReturnType<typeof retrieve>>[number];
