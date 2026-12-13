import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guessKind, titleFromFileName } from "@/lib/domain/kinds";
import { findLikelyMatch } from "@/lib/domain/match";
import { withUser } from "@/lib/http";

/** Before upload: guess the kind and title, and whether this looks like a newer copy of an existing document. */
export const POST = withUser(async (userId, req) => {
  const { fileName } = z.object({ fileName: z.string().min(1).max(200) }).parse(await req.json());
  const kind = guessKind(fileName);
  const docs = await db.document.findMany({ where: { userId }, select: { id: true, title: true, kind: true } });
  const match = findLikelyMatch(fileName, kind, docs);
  return NextResponse.json({ kind: match?.kind ?? kind, title: titleFromFileName(fileName), match });
});
