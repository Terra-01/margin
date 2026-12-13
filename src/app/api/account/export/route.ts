import { NextResponse } from "next/server";
import { Zip, ZipPassThrough, strToU8 } from "fflate";
import { db } from "@/lib/db";
import { UserError } from "@/lib/errors";
import { withUser } from "@/lib/http";
import { getFile } from "@/lib/storage";
import { spend } from "@/lib/usage";

export const maxDuration = 300;

const safe = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 100) || "Untitled";

/** Everything Margin holds for this user, as one zip: the original files plus a JSON file of documents, answers and receipts. */
export const GET = withUser(async (userId, req) => {
  try {
    await spend(userId, "export");
  } catch (err) {
    // The data page links here directly, so send the person back to it with a note rather than a JSON error.
    if (err instanceof UserError) return NextResponse.redirect(new URL("/data?limit=export", req.url), 303);
    throw err;
  }
  const [documents, questions, receipts] = await Promise.all([
    db.document.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, include: { versions: { orderBy: { number: "asc" } } } }),
    db.question.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.deletionReceipt.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
  ]);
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

  // Streamed one file at a time: Vercel refuses responses over 4.5 MB unless they stream, and memory stays small.
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const zip = new Zip((err, chunk, final) => {
        if (err) return controller.error(err);
        controller.enqueue(chunk);
        if (final) controller.close();
      });
      const add = (name: string, bytes: Uint8Array) => {
        // PDFs and Word files are already compressed, so store them as they are.
        const entry = new ZipPassThrough(name);
        zip.add(entry);
        entry.push(bytes, true);
      };
      try {
        for (const [i, d] of documents.entries()) {
          for (const v of d.versions) add(`files/${i + 1}. ${safe(d.title)}/v${v.number} ${safe(v.fileName)}`, new Uint8Array(await getFile(v.fileKey)));
        }
        add("margin-data.json", strToU8(JSON.stringify(data, null, 2)));
        zip.end();
      } catch (err) {
        console.error(err);
        controller.error(err);
      }
    },
  });

  const name = `margin-data-${new Date().toISOString().slice(0, 10)}.zip`;
  return new Response(body, {
    headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
  });
});
