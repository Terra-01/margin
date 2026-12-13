import "server-only";
import { db } from "@/lib/db";
import { DAILY_LIMITS, type Allowance } from "@/lib/limits";
import { usedUp } from "@/lib/usage";

const NOUN: Record<Allowance, [one: string, many: string]> = {
  question: ["question", "questions"],
  upload: ["file", "files"],
  explain: ["explanation", "explanations"],
  export: ["download", "downloads"],
};

/** What an action costs, said before it: "This uses 1 of your 50 questions today. 48 left."; the limit's own words
 *  once it is used up. Counts what `spend` counts: the last 24 hours. */
export async function actionCost(userId: string, kind: Allowance) {
  const used = await db.usageEvent.count({ where: { userId, kind, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
  const limit = DAILY_LIMITS[kind];
  if (used >= limit) return { text: usedUp(kind), usedUp: true };
  const [one, many] = NOUN[kind];
  const left = limit - used - 1;
  return { text: left === 0 ? `This uses your last ${one} today.` : `This uses 1 of your ${limit} ${many} today. ${left} left.` };
}

export const questionCost = (userId: string) => actionCost(userId, "question");
