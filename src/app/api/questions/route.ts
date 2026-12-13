import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { UserError } from "@/lib/documents";
import { withUser } from "@/lib/http";
import { answerQuestion } from "@/lib/rag/answer";
import { spend } from "@/lib/usage";

export const maxDuration = 60;

export const POST = withUser(async (userId, req) => {
  const body = z.object({ question: z.string().trim().min(3).max(500), scopeDocumentId: z.string().nullable().optional() }).safeParse(await req.json());
  if (!body.success) throw new UserError("Type a question of at least a few words.");
  const scope = body.data.scopeDocumentId ?? null;
  if (scope && !(await db.document.findFirst({ where: { id: scope, userId }, select: { id: true } }))) throw new UserError("That document no longer exists.");
  if (!(await db.document.count({ where: { userId } }))) throw new UserError("Add a document first, then ask it anything.");
  await spend(userId, "question");
  const q = await answerQuestion(userId, body.data.question, scope);
  return NextResponse.json({ id: q.id });
});
