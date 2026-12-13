import "server-only";
import { db } from "./db";
import { UserError } from "./errors";
import { DAILY_LIMITS, type Allowance } from "./limits";

const DAY = 24 * 60 * 60 * 1000;

/** A limit in two short sentences: what is used up, what still works and is kept, and when it comes back. */
const USED_UP: Record<Allowance, (n: number) => string> = {
  question: (n) => `You’ve asked ${n} questions in the last day, the most for now. Your answers and documents are all kept; you can ask again tomorrow.`,
  upload: (n) => `You’ve added ${n} files in the last day, the most for now. Your documents are kept and you can still ask about them; add more tomorrow.`,
  explain: (n) => `You’ve used Explain ${n} times in the last day, the most for now. Your answers and pages are all still here; Explain comes back tomorrow.`,
  export: (n) => `You’ve downloaded your data ${n} times in the last day, the most for now. Everything is kept here; you can download it again tomorrow.`,
};

export const usedUp = (kind: Allowance) => USED_UP[kind](DAILY_LIMITS[kind]);

/** Count one costly action, or refuse it once the last 24 hours' allowance is used up. */
export async function spend(userId: string, kind: Allowance) {
  const since = new Date(Date.now() - DAY);
  const [, count] = await db.$transaction([
    db.usageEvent.deleteMany({ where: { userId, createdAt: { lt: since } } }),
    db.usageEvent.count({ where: { userId, kind } }),
  ]);
  const limit = DAILY_LIMITS[kind];
  if (count >= limit) throw new UserError(usedUp(kind));
  await db.usageEvent.create({ data: { userId, kind } });
}
