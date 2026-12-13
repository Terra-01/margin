import "server-only";
import { db } from "@/lib/db";

/** Files added in the last 24 hours, so the add dialog can say what is left before you spend one. One cheap count. */
export function uploadsToday(userId: string) {
  return db.usageEvent.count({ where: { userId, kind: "upload", createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
}
