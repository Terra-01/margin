import "server-only";
import { randomUUID } from "node:crypto";
import type { DocKind, Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { DOCX, MAX_DOCUMENTS, MAX_FILE_BYTES, MAX_STORAGE_BYTES, sniffType } from "./limits";
import { deleteFiles, putFile } from "./storage";
import { spend } from "./usage";
import { currentVersion, liveVersion } from "./versions";

import { UserError } from "./errors";
export { UserError };

/** Processing runs after the response; if the server stopped mid-way, don't leave a file "Reading" forever. */
async function expireStuck(userId: string) {
  await db.documentVersion.updateMany({
    where: { userId, status: "processing", createdAt: { lt: new Date(Date.now() - 10 * 60 * 1000) } },
    data: { status: "failed", error: "Reading this file took too long, so I stopped. Nothing else changed. Please add it again." },
  });
}

export async function listDocuments(userId: string) {
  await expireStuck(userId);
  const docs = await db.document.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { versions: { orderBy: { number: "desc" } } },
  });
  return docs.map((d) => {
    // A newer copy still being read (or one that failed) doesn't stop the older one answering.
    const cur = liveVersion(d.versions) ?? currentVersion(d.versions);
    const amendments = d.versions.filter((v) => v.role === "amendment" && v.active).length;
    return {
      id: d.id,
      title: d.title,
      kind: d.kind,
      updatedAt: d.updatedAt,
      status: cur?.status ?? "processing",
      pageCount: cur?.pageCount ?? null,
      versionCount: d.versions.filter((v) => v.role !== "amendment").length,
      amendments,
      questions: ((cur?.overview as { questions?: string[] } | null)?.questions ?? []).slice(0, 3),
    };
  });
}
export type DocumentListItem = Awaited<ReturnType<typeof listDocuments>>[number];

export async function getDocument(userId: string, id: string) {
  await expireStuck(userId);
  return db.document.findFirst({ where: { id, userId }, include: { versions: { orderBy: { number: "desc" } } } });
}

/** Documents that take one of the MAX_DOCUMENTS slots: a file I couldn't read doesn't, so only documents with at
 *  least one copy that isn't failed count. */
export function countKeptDocuments(userId: string) {
  return db.document.count({ where: { userId, versions: { some: { status: { not: "failed" } } } } });
}

type UploadInput = { file: File; kind: DocKind; title?: string; documentId?: string; role?: "replacement" | "amendment"; label?: string };

/** Store an uploaded file as a new document, or as a new version of an existing one. */
export async function createUpload(userId: string, input: UploadInput) {
  const { file } = input;
  if (file.size > MAX_FILE_BYTES) throw new UserError(`This file is larger than ${MAX_FILE_BYTES / 1024 / 1024} MB, the most I can take. Try a smaller copy.`);
  if (file.size === 0) throw new UserError("This file is empty. Try a different file.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const mimeType = sniffType(bytes, file.name);
  if (!mimeType) throw new UserError("I can only read PDF and Word (.docx) files for now. Try a different file.");

  let documentId = input.documentId;
  let number = 1;
  let role: "original" | "replacement" | "amendment" = "original";
  if (documentId) {
    const doc = await db.document.findFirst({ where: { id: documentId, userId }, include: { versions: true } });
    if (!doc) throw new UserError("I can't find that document. It may have been deleted.");
    number = Math.max(0, ...doc.versions.map((v) => v.number)) + 1;
    role = input.role ?? "replacement";
  } else {
    const count = await countKeptDocuments(userId);
    if (count >= MAX_DOCUMENTS) throw new UserError(`You can keep up to ${MAX_DOCUMENTS} documents for now. Delete one to add another.`);
  }
  const stored = (await db.documentVersion.aggregate({ where: { userId }, _sum: { sizeBytes: true } }))._sum.sizeBytes ?? 0;
  if (stored + file.size > MAX_STORAGE_BYTES) {
    throw new UserError(`Your files take up ${Math.ceil(stored / 1024 / 1024)} MB of the ${MAX_STORAGE_BYTES / 1024 / 1024} MB you can keep for now. Delete a document to make room.`);
  }
  await spend(userId, "upload");
  const isNew = !documentId;
  documentId ??= randomUUID();

  const versionId = randomUUID();
  const ext = mimeType === DOCX ? "docx" : "pdf";
  const fileKey = `${userId}/${documentId}/${versionId}.${ext}`;
  // Store the file first, then create the rows together, so a failed upload never leaves an empty document behind.
  await putFile(fileKey, bytes, mimeType);
  const version = {
    id: versionId, documentId, userId, number, role, label: input.label?.slice(0, 80) || null,
    fileKey, fileName: file.name.slice(0, 200), mimeType, sizeBytes: file.size,
  };
  try {
    await db.$transaction(async (tx) => {
      if (isNew) await tx.document.create({ data: { id: documentId, userId, title: (input.title || file.name).slice(0, 140), kind: input.kind } });
      await tx.documentVersion.create({ data: version });
    });
  } catch (err) {
    await deleteFiles([fileKey]).catch(() => {});
    throw err;
  }
  return { documentId, versionId };
}

/** Permanently delete a document: files, passages, versions, and quotes in past answers. Returns a receipt. */
export async function deleteDocument(userId: string, id: string) {
  const doc = await getDocument(userId, id);
  if (!doc) throw new UserError("I can't find that document. It may have been deleted.");
  const mentioning = await db.question.findMany({ where: { userId, documentIds: { has: id } }, select: { id: true, answer: true, documentIds: true } });
  const citesIt = (a: unknown) => Object.values((a as { sources?: Record<string, { documentId: string }> } | null)?.sources ?? {}).some((s) => s.documentId === id);
  const cited = mentioning.filter((q) => citesIt(q.answer));
  const searchedOnly = mentioning.filter((q) => !citesIt(q.answer));
  const files = doc.versions.length;
  const items = [
    files === 1 ? "The file" : `${files === 2 ? "Both files" : `All ${files} files`}: every copy and every change`,
    "Its summary, and everything I used to search it",
    cited.length
      ? `Its quotes in ${cited.length === 1 ? "1 past answer. It now says" : `${cited.length} past answers. They now say`} “The document behind this answer was deleted.”`
      : "No past answers used it, so none changed",
  ];
  const { receipt, fileKeys } = await db.$transaction(async (tx) => {
    await tx.question.updateMany({
      where: { id: { in: cited.map((q) => q.id) } },
      data: { status: "source_deleted", answer: { status: "source_deleted" } as Prisma.InputJsonValue },
    });
    // Answers that only searched it keep their answer, minus its name in "What I searched".
    for (const q of searchedOnly) {
      const a = q.answer as { searched?: { documentId: string }[] } & Record<string, unknown>;
      await tx.question.update({
        where: { id: q.id },
        data: {
          answer: { ...a, searched: (a.searched ?? []).filter((s) => s.documentId !== id) } as Prisma.InputJsonValue,
          documentIds: q.documentIds.filter((d) => d !== id),
        },
      });
    }
    // Read the files here, not from `doc`: a version uploaded since then is deleted with the document too.
    const fileKeys = (await tx.documentVersion.findMany({ where: { documentId: doc.id, userId }, select: { fileKey: true } })).map((v) => v.fileKey);
    await tx.document.delete({ where: { id: doc.id, userId } });
    return { receipt: await tx.deletionReceipt.create({ data: { userId, title: doc.title, items } }), fileKeys };
  });
  await deleteFiles(fileKeys);
  return receipt;
}

/** Everything the user has, gone. */
export async function deleteAllData(userId: string) {
  const versions = await db.documentVersion.findMany({ where: { userId }, select: { fileKey: true } });
  // Rows first, then files, so a failure never leaves documents pointing at files that are gone.
  await db.$transaction([
    db.document.deleteMany({ where: { userId } }),
    db.question.deleteMany({ where: { userId } }),
    db.deletionReceipt.deleteMany({ where: { userId } }),
    db.usageEvent.deleteMany({ where: { userId } }),
  ]);
  await deleteFiles(versions.map((v) => v.fileKey));
}
