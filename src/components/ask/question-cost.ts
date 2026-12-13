import "server-only";
import { db } from "@/lib/db";
import { DAILY_LIMITS } from "@/lib/limits";
import { usedUp } from "@/lib/usage";

/** What asking costs, said before sending; the limit's own words once it is used up. Counts what `spend` counts. */
export async function questionCost(userId: string) {
  const used = await db.usageEvent.count({ where: { userId, kind: "question", createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
  const limit = DAILY_LIMITS.question;
  return used >= limit ? { text: usedUp("question"), usedUp: true } : { text: `Uses 1 of your ${limit} questions today.` };
}
