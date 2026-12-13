import { NextResponse } from "next/server";
import { z } from "zod";
import { ai } from "@/lib/ai";
import { db } from "@/lib/db";
import { quoteIsInPassage } from "@/lib/domain/text";
import { withUser } from "@/lib/http";
import { spend } from "@/lib/usage";

/** General, labelled explanation of a passage's words. Never advice, never from other documents. */
export const POST = withUser(async (userId, req) => {
  const { passageId, quote } = z.object({ passageId: z.string(), quote: z.string().max(2000).optional() }).parse(await req.json());
  const p = await db.passage.findFirst({ where: { id: passageId, userId }, select: { text: true } });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await spend(userId, "explain");
  const text = quote && quoteIsInPassage(quote, p.text) ? quote : p.text;
  return NextResponse.json(await ai().explain(text));
});
