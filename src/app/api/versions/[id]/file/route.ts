import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withUser } from "@/lib/http";
import { getFile } from "@/lib/storage";

/** The original file, streamed only to its owner. */
export const GET = withUser<{ params: Promise<{ id: string }> }>(async (userId, _req, { params }) => {
  const v = await db.documentVersion.findFirst({ where: { id: (await params).id, userId } });
  if (!v) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await getFile(v.fileKey);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": v.mimeType,
      "Content-Disposition": `inline; filename="${v.fileName.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(v.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
