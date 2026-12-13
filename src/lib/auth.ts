import "server-only";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { env, assertConfigured } from "./env";

export const LOCAL_DEV_USER = "local-dev-user";

/** The signed-in user's id, or null. In local development without Clerk keys, a fixed dev user. */
export async function getUserId(): Promise<string | null> {
  await connection(); // per-user: never prerender at build time
  if (env.clerk) {
    const { userId } = await auth();
    return userId;
  }
  assertConfigured("clerk");
  return LOCAL_DEV_USER;
}

/** For pages: sends signed-out visitors to sign in. */
export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) redirect("/sign-in");
  return userId;
}
