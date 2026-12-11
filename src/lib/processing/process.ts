import "server-only";
import { randomUUID } from "node:crypto";
import { ai, type OverviewDraft, type PassageForAI } from "../ai";
import { db } from "../db";
import { chunkBlocks, looksScanned } from "../domain/chunk";
import { quoteIsInPassage } from "../domain/text";
import { MAX_PAGES } from "../limits";
import { getFile } from "../storage";
import { toVector } from "../vector";
import { versionNote } from "../versions";
import { extract } from "./extract";

export type Overview = {
  lead: { text: string; passageId: string; quote: string; page: number | null } | null;
  summary: { text: string; passageId: string; quote: string; page: number | null }[];
  sections: { title: string; passageId: string; page: number | null }[];
  terms: { term: string; meaning: string; passageId: string | null; quote: string | null; page: number | null }[];
  questions: string[];
};

class ReadError extends Error {}
const SCAN = "This looks like a scan or a photo of paper, so there's no text inside to read. Reading scans is coming soon. If you have the original PDF or Word file, upload that instead.";

async function stage(id: string, stage: number) {
  await db.documentVersion.update({ where: { id }, data: { stage } });
}

/** Read, index and summarise one uploaded version. Runs after the upload response is sent. */
export async function processVersion(versionId: string) {
  const v = await db.documentVersion.findUnique({ where: { id: versionId }, include: { document: true } });
  if (!v || v.status !== "processing") return;
  try {
    await stage(v.id, 1);
    const file = await getFile(v.fileKey);
    const ex = await extract(file, v.mimeType);
    if (ex.pageCount && ex.pageCount > MAX_PAGES) throw new ReadError(`This file has ${ex.pageCount} pages. For now the limit is ${MAX_PAGES} pages per file.`);
    if (looksScanned(ex.pageTexts)) throw new ReadError(SCAN);

    await stage(v.id, 2);
    const chunks = chunkBlocks(ex.blocks);
    if (chunks.length === 0) throw new ReadError(SCAN);
    const vectors = await ai().embed(chunks.map((c) => (c.heading ? `${c.heading}\n` : "") + c.text));
    const rows = chunks.map((c, i) => ({ ...c, id: randomUUID(), vector: toVector(vectors[i]) }));
    await db.$transaction(
      rows.map(
        (r) => db.$executeRaw`INSERT INTO "Passage" ("id","userId","documentId","versionId","index","page","heading","text","embedding")
          VALUES (${r.id}, ${v.userId}, ${v.documentId}, ${v.id}, ${r.index}, ${r.page}, ${r.heading}, ${r.text}, ${r.vector}::vector)`,
      ),
    );

    await stage(v.id, 3);
    let overview: Overview | null = null;
    if (v.role !== "amendment") {
      const forAI: PassageForAI[] = rows.slice(0, 60).map((r) => ({
        id: r.id, documentTitle: v.document.title, kind: v.document.kind, page: r.page, heading: r.heading, versionNote: versionNote(v), text: r.text,
      }));
      overview = verifyOverview(await ai().overview({ title: v.document.title, kind: v.document.kind }, forAI), rows);
    }

    await db.$transaction(async (tx) => {
      await tx.documentVersion.update({
        where: { id: v.id },
        data: { status: "ready", stage: 4, pageCount: ex.pageCount, overview: overview ?? undefined },
      });
      // A replacement retires every older version (and the amendments that applied to them).
      if (v.role === "replacement")
        await tx.documentVersion.updateMany({ where: { documentId: v.documentId, id: { not: v.id } }, data: { active: false } });
      await tx.document.update({ where: { id: v.documentId }, data: { updatedAt: new Date() } });
    });
  } catch (err) {
    const message = err instanceof ReadError ? err.message : "Something went wrong while reading this file. Please try uploading it again.";
    if (!(err instanceof ReadError)) console.error("processVersion failed", versionId, err);
    await db.passage.deleteMany({ where: { versionId } });
    await db.documentVersion.update({ where: { id: versionId }, data: { status: "failed", error: message } });
  }
}

/** Keep only overview lines whose quotes really appear in the passage they cite. */
export function verifyOverview(d: OverviewDraft, rows: { id: string; text: string; page: number | null }[]): Overview {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const ok = (id: string | null, quote: string | null) => !!id && !!quote && byId.has(id) && quoteIsInPassage(quote, byId.get(id)!.text);
  const page = (id: string | null) => (id ? byId.get(id)?.page ?? null : null);
  return {
    lead: d.lead && ok(d.lead.passageId, d.lead.quote) ? { ...d.lead, page: page(d.lead.passageId) } : null,
    summary: d.summary.filter((s) => ok(s.passageId, s.quote)).map((s) => ({ ...s, page: page(s.passageId) })),
    sections: d.sections.filter((s) => byId.has(s.passageId)).slice(0, 10).map((s) => ({ ...s, page: page(s.passageId) })),
    terms: d.terms.slice(0, 4).map((t) =>
      ok(t.passageId, t.quote) ? { ...t, page: page(t.passageId) } : { term: t.term, meaning: t.meaning, passageId: null, quote: null, page: null },
    ),
    questions: d.questions.slice(0, 3),
  };
}
