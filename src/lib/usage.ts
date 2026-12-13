import "server-only";
import { db } from "./db";
import { UserError } from "./errors";
import { DAILY_LIMITS, type Allowance } from "./limits";

const DAY = 24 * 60 * 60 * 1000;

const used: Record<Allowance, (n: number) => string> = {
  question: (n) => `You’ve asked ${n} questions in the last day`,
  upload: (n) => `You’ve added ${n} files in the last day`,
  explain: (n) => `You’ve used Explain ${n} times in the last day`,
  export: (n) => `You’ve downloaded your data ${n} times in the last day`,
};

/** Count one costly action, or refuse it once the last 24 hours' allowance is used up. */
export async function spend(userId: string, kind: Allowance) {
  const since = new Date(Date.now() - DAY);
  const [, count] = await db.$transaction([
    db.usageEvent.deleteMany({ where: { userId, createdAt: { lt: since } } }),
    db.usageEvent.count({ where: { userId, kind } }),
  ]);
  const limit = DAILY_LIMITS[kind];
  if (count >= limit) throw new UserError(`${used[kind](limit)}, the limit for now. Please try again tomorrow.`);
  await db.usageEvent.create({ data: { userId, kind } });
}
