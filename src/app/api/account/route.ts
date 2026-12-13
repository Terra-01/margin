import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { UserError, deleteAllData } from "@/lib/documents";
import { env } from "@/lib/env";
import { withUser } from "@/lib/http";

/** Delete every document, answer and receipt, then the sign-in account itself. */
export const DELETE = withUser(async (userId, req) => {
  const { confirm } = z.object({ confirm: z.string() }).parse(await req.json());
  if (confirm.trim().toLowerCase() !== "delete everything") throw new UserError("Type “delete everything” to confirm.");
  await deleteAllData(userId);
  if (env.clerk) await (await clerkClient()).users.deleteUser(userId);
  return NextResponse.json({ ok: true });
});
