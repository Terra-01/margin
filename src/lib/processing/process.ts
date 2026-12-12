import "server-only";
import { randomUUID } from "node:crypto";
import { ai, type PassageForAI } from "../ai";
import { db } from "../db";
import { chunkBlocks, looksScanned } from "../domain/chunk";
import { MAX_PAGES } from "../limits";
import { getFile } from "../storage";
import { toVector } from "../vector";
import { activeAmendments, currentVersion, versionLabel, versionNote } from "../versions";
import { extract } from "./extract";
import { verifyOverview, type Overview } from "./verify";

export type { Overview };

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
    // A change rewrites the main version's overview, so it never shows a term the change has replaced.
    if (v.role === "amendment") await refreshOverview(v.documentId, v.id).catch((err) => console.error("refreshOverview failed", v.documentId, err));
    else {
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
      // A replacement retires every older version (and the amendments that applied to them), never newer uploads.
      if (v.role === "replacement")
        await tx.documentVersion.updateMany({ where: { documentId: v.documentId, number: { lt: v.number } }, data: { active: false } });
      await tx.document.update({ where: { id: v.documentId }, data: { updatedAt: new Date() } });
    });
  } catch (err) {
    const message = err instanceof ReadError ? err.message : "Something went wrong while reading this file. Please try uploading it again.";
    if (!(err instanceof ReadError)) console.error("processVersion failed", versionId, err);
    await db.passage.deleteMany({ where: { versionId } });
    // updateMany: the document may have been deleted while it was being read.
    await db.documentVersion.updateMany({ where: { id: versionId }, data: { status: "failed", error: message } });
  }
}

/** Rewrite the current version's overview, read together with every change that applies on top of it. */
async function refreshOverview(documentId: string, newChangeId: string) {
  const doc = await db.document.findUnique({ where: { id: documentId }, include: { versions: true } });
  const main = doc && currentVersion(doc.versions.filter((x) => x.status === "ready"));
  if (!doc || !main) return;
  const changes = [...activeAmendments(doc.versions).filter((x) => x.id !== newChangeId), ...doc.versions.filter((x) => x.id === newChangeId)];
  const versions = new Map(doc.versions.map((x) => [x.id, x]));
  const passages = await db.passage.findMany({
    where: { versionId: { in: [main.id, ...changes.map((c) => c.id)] } },
    orderBy: { index: "asc" },
    select: { id: true, versionId: true, page: true, heading: true, text: true },
  });
  const rows = [...passages.filter((p) => p.versionId === main.id).slice(0, 60), ...passages.filter((p) => p.versionId !== main.id).slice(0, 20)];
  const forAI: PassageForAI[] = rows.map((r) => ({
    id: r.id, documentTitle: doc.title, kind: doc.kind, page: r.page, heading: r.heading, versionNote: versionNote(versions.get(r.versionId)!), text: r.text,
  }));
  const labelled = rows.map((r) => (r.versionId === main.id ? r : { ...r, from: versionLabel(versions.get(r.versionId)!) }));
  const overview = verifyOverview(await ai().overview({ title: doc.title, kind: doc.kind }, forAI), labelled);
  await db.documentVersion.update({ where: { id: main.id }, data: { overview } });
}
