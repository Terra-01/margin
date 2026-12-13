import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { withUser } from "@/lib/http";
import { changeName } from "@/lib/ui/labels";
import { activeAmendments, currentVersion, versionLabel } from "@/lib/versions";

/** A cited passage with the text around it, for the source panel. */
export const GET = withUser<{ params: Promise<{ id: string }> }>(async (userId, _req, { params }) => {
  const p = await db.passage.findFirst({ where: { id: (await params).id, userId }, include: { document: { include: { versions: { where: { userId } } } }, version: true } });
  if (!p) return NextResponse.json({ error: "I can’t find this page any more. Its document may have been deleted." }, { status: 404 });
  const around = await db.passage.findMany({
    where: { versionId: p.versionId, userId, index: { gte: p.index - 1, lte: p.index + 1 }, ...(p.page != null ? { page: p.page } : {}) },
    orderBy: { index: "asc" },
    select: { id: true, text: true, heading: true },
  });
  const cur = currentVersion(p.document.versions);
  // A part from the main copy: the changes in use on top of it, each with its first part, so the panel can say so.
  const changes =
    p.version.role === "amendment"
      ? []
      : await Promise.all(
          activeAmendments(p.document.versions).map(async (a) => ({
            versionId: a.id,
            label: versionLabel(a),
            firstPartId: (await db.passage.findFirst({ where: { versionId: a.id, userId }, orderBy: { index: "asc" }, select: { id: true } }))?.id ?? null,
          })),
        );
  return NextResponse.json({
    id: p.id,
    page: p.page,
    pageCount: p.version.pageCount,
    heading: p.heading,
    document: { id: p.document.id, title: p.document.title, kind: p.document.kind },
    version: {
      id: p.version.id, label: versionLabel(p.version), role: p.version.role, active: p.version.active,
      // A change is named by itself (its label, else its file name), so its page 1 is never shown as the document's.
      name: p.version.role === "amendment" ? changeName(p.version.label, p.version.fileName) : null,
      isCurrent: p.version.role === "amendment" ? p.version.active : cur?.id === p.version.id,
    },
    changes,
    blocks: around.map((b) => ({ id: b.id, text: b.text, heading: b.heading, isTarget: b.id === p.id })),
  });
});
