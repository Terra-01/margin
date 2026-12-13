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
const SCAN = "This looks like a scan or a photo of paper, so there are no words in it I can read yet. If you have the original PDF or Word file, add that instead.";

async function stage(userId: string, id: string, stage: number) {
  await db.documentVersion.updateMany({ where: { id, userId }, data: { stage } });
}

/** Read, index and summarise one uploaded version. Runs after the upload response is sent. */
export async function processVersion(userId: string, versionId: string) {
  const v = await db.documentVersion.findFirst({ where: { id: versionId, userId }, include: { document: true } });
  if (!v || v.status !== "processing") return;
  try {
    await stage(userId, v.id, 1);
    const file = await getFile(v.fileKey);
    const ex = await extract(file, v.mimeType);
    if (ex.pageCount && ex.pageCount > MAX_PAGES) throw new ReadError(`This file has ${ex.pageCount} pages, and I can read up to ${MAX_PAGES} for now. Try a shorter file.`);
    if (looksScanned(ex.pageTexts)) throw new ReadError(SCAN);

    await stage(userId, v.id, 2);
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

    await stage(userId, v.id, 3);
    let overview: Overview | null = null;
    // A change rewrites the main version's overview, so it never shows a term the change has replaced.
    if (v.role === "amendment") await refreshOverview(userId, v.documentId, v.id).catch((err) => console.error("refreshOverview failed", v.documentId, err));
    else {
      const forAI: PassageForAI[] = rows.slice(0, 60).map((r) => ({
        id: r.id, documentTitle: v.document.title, kind: v.document.kind, page: r.page, heading: r.heading, versionNote: versionNote(v), text: r.text,
      }));
      overview = verifyOverview(await ai().overview({ title: v.document.title, kind: v.document.kind }, forAI), rows);
    }

    await db.$transaction(async (tx) => {
      await tx.documentVersion.update({
        where: { id: v.id, userId },
        data: { status: "ready", stage: 4, pageCount: ex.pageCount, overview: overview ?? undefined },
      });
      // A replacement retires every older version (and the amendments that applied to them), never newer uploads.
      if (v.role === "replacement")
        await tx.documentVersion.updateMany({ where: { documentId: v.documentId, userId, number: { lt: v.number } }, data: { active: false } });
      await tx.document.update({ where: { id: v.documentId, userId }, data: { updatedAt: new Date() } });
    });
    // An amendment that finished while this version was still being read couldn't rewrite its overview then, so do it now.
    if (v.role !== "amendment" && (await db.documentVersion.count({ where: { documentId: v.documentId, userId, role: "amendment", active: true, status: "ready" } })))
      await refreshOverview(userId, v.documentId).catch((err) => console.error("refreshOverview failed", v.documentId, err));
  } catch (err) {
    const message = err instanceof ReadError ? err.message : "I stopped part-way through reading this file. That's on my side, and nothing else changed. Please add it again.";
    if (!(err instanceof ReadError)) console.error("processVersion failed", versionId, err);
    await db.passage.deleteMany({ where: { versionId, userId } });
    // updateMany: the document may have been deleted while it was being read.
    await db.documentVersion.updateMany({ where: { id: versionId, userId }, data: { status: "failed", error: message } });
  }
}

/** Rewrite the current version's overview, read together with every change that applies on top of it. */
async function refreshOverview(userId: string, documentId: string, newChangeId?: string) {
  const doc = await db.document.findFirst({ where: { id: documentId, userId }, include: { versions: true } });
  const main = doc && currentVersion(doc.versions.filter((x) => x.status === "ready"));
  if (!doc || !main) return;
  const changes = [...activeAmendments(doc.versions).filter((x) => x.id !== newChangeId), ...doc.versions.filter((x) => x.id === newChangeId)];
  const versions = new Map(doc.versions.map((x) => [x.id, x]));
  const passages = await db.passage.findMany({
    where: { userId, versionId: { in: [main.id, ...changes.map((c) => c.id)] } },
    orderBy: { index: "asc" },
    select: { id: true, versionId: true, page: true, heading: true, text: true },
  });
  const rows = [...passages.filter((p) => p.versionId === main.id).slice(0, 60), ...passages.filter((p) => p.versionId !== main.id).slice(0, 20)];
  const forAI: PassageForAI[] = rows.map((r) => ({
    id: r.id, documentTitle: doc.title, kind: doc.kind, page: r.page, heading: r.heading, versionNote: versionNote(versions.get(r.versionId)!), text: r.text,
  }));
  const labelled = rows.map((r) => (r.versionId === main.id ? r : { ...r, from: versionLabel(versions.get(r.versionId)!) }));
  const overview = verifyOverview(await ai().overview({ title: doc.title, kind: doc.kind }, forAI), labelled);
  await db.documentVersion.updateMany({ where: { id: main.id, userId }, data: { overview } });
}
