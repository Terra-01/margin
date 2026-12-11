import { NextResponse } from "next/server";
import { z } from "zod";
import { UserError, deleteDocument, getDocument } from "@/lib/documents";
import { withUser } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** Status for the document page while it is being read. */
export const GET = withUser<Ctx>(async (userId, _req, { params }) => {
  const doc = await getDocument(userId, (await params).id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ versions: doc.versions.map((v) => ({ id: v.id, status: v.status, stage: v.stage })) });
});

/** Permanent delete. The caller must type the document's title to confirm. */
export const DELETE = withUser<Ctx>(async (userId, req, { params }) => {
  const { id } = await params;
  const { confirm } = z.object({ confirm: z.string() }).parse(await req.json());
  const doc = await getDocument(userId, id);
  if (!doc) throw new UserError("That document no longer exists.");
  if (confirm.trim().toLowerCase() !== doc.title.trim().toLowerCase()) throw new UserError("The name you typed doesn't match.");
  const receipt = await deleteDocument(userId, id);
  return NextResponse.json({ receiptId: receipt.id });
});
