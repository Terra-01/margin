import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { UserError } from "@/lib/documents";
import { withUser } from "@/lib/http";
import { MAX_QUESTIONS_PER_DAY } from "@/lib/limits";
import { answerQuestion } from "@/lib/rag/answer";

export const maxDuration = 60;

export const POST = withUser(async (userId, req) => {
  const body = z.object({ question: z.string().trim().min(3).max(500), scopeDocumentId: z.string().nullable().optional() }).safeParse(await req.json());
  if (!body.success) throw new UserError("Type a question of at least a few words.");
  const scope = body.data.scopeDocumentId ?? null;
  if (scope && !(await db.document.findFirst({ where: { id: scope, userId }, select: { id: true } }))) throw new UserError("That document no longer exists.");
  if (!(await db.document.count({ where: { userId } }))) throw new UserError("Add a document first, then ask it anything.");
  const asked = await db.question.count({ where: { userId, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
  if (asked >= MAX_QUESTIONS_PER_DAY) throw new UserError(`You’ve asked ${MAX_QUESTIONS_PER_DAY} questions in the last day, the limit for now. Please try again tomorrow.`);
  const q = await answerQuestion(userId, body.data.question, scope);
  return NextResponse.json({ id: q.id });
});
