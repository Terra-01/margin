import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withUser } from "@/lib/http";
import { currentVersion, versionLabel } from "@/lib/versions";

/** A cited passage with the text around it, for the source panel. */
export const GET = withUser<{ params: Promise<{ id: string }> }>(async (userId, _req, { params }) => {
  const p = await db.passage.findFirst({ where: { id: (await params).id, userId }, include: { document: { include: { versions: true } }, version: true } });
  if (!p) return NextResponse.json({ error: "I can’t find this page any more. Its document may have been deleted." }, { status: 404 });
  const around = await db.passage.findMany({
    where: { versionId: p.versionId, userId, index: { gte: p.index - 1, lte: p.index + 1 }, ...(p.page != null ? { page: p.page } : {}) },
    orderBy: { index: "asc" },
    select: { id: true, text: true, heading: true },
  });
  const cur = currentVersion(p.document.versions);
  return NextResponse.json({
    id: p.id,
    page: p.page,
    pageCount: p.version.pageCount,
    heading: p.heading,
    document: { id: p.document.id, title: p.document.title, kind: p.document.kind },
    version: {
      id: p.version.id, label: versionLabel(p.version), role: p.version.role, active: p.version.active,
      isCurrent: p.version.role === "amendment" ? p.version.active : cur?.id === p.version.id,
    },
    blocks: around.map((b) => ({ id: b.id, text: b.text, heading: b.heading, isTarget: b.id === p.id })),
  });
});
