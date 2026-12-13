import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getUserId } from "./auth";
import { UserError } from "./errors";

/** Wraps a route handler: 401 when signed out, friendly 400 for user errors, logged 500 otherwise. */
export function withUser<C>(handler: (userId: string, req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    try {
      return await handler(userId, req, ctx);
    } catch (err) {
      if (err instanceof UserError) return NextResponse.json({ error: err.message }, { status: 400 });
      if (err instanceof ZodError || err instanceof SyntaxError) return NextResponse.json({ error: "I didn’t understand that. Please try again." }, { status: 400 });
      console.error(err);
      return NextResponse.json({ error: "That’s on our side. Your documents are safe. Please try again." }, { status: 500 });
    }
  };
}
