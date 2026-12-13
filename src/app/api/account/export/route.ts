import { strToU8, zipSync, type Zippable } from "fflate";
import { db } from "@/lib/db";
import { withUser } from "@/lib/http";
import { getFile } from "@/lib/storage";

const safe = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 100) || "Untitled";

/** Everything Margin holds for this user, as one zip: the original files plus a JSON file of documents, answers and receipts. */
export const GET = withUser(async (userId) => {
  const [documents, questions, receipts] = await Promise.all([
    db.document.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, include: { versions: { orderBy: { number: "asc" } } } }),
    db.question.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.deletionReceipt.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
  ]);

  const zip: Zippable = {};
  for (const [i, d] of documents.entries()) {
    for (const v of d.versions) {
      // PDFs and Word files are already compressed, so store them as they are.
      zip[`files/${i + 1}. ${safe(d.title)}/v${v.number} ${safe(v.fileName)}`] = [new Uint8Array(await getFile(v.fileKey)), { level: 0 }];
    }
  }
  const data = {
    exportedAt: new Date().toISOString(),
    documents: documents.map((d) => ({
      id: d.id, title: d.title, kind: d.kind, createdAt: d.createdAt,
      versions: d.versions.map((v) => ({
        number: v.number, role: v.role, label: v.label, inUse: v.active, fileName: v.fileName, pageCount: v.pageCount,
        status: v.status, error: v.error, overview: v.overview, createdAt: v.createdAt,
      })),
    })),
    questions: questions.map((q) => ({ question: q.question, status: q.status, answer: q.answer, createdAt: q.createdAt })),
    deletionReceipts: receipts.map((r) => ({ title: r.title, items: r.items, createdAt: r.createdAt })),
  };
  zip["margin-data.json"] = strToU8(JSON.stringify(data, null, 2));

  const name = `margin-data-${new Date().toISOString().slice(0, 10)}.zip`;
  return new Response(Buffer.from(zipSync(zip)), {
    headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
  });
});
