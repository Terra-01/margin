import { beforeEach, describe, expect, it, vi } from "vitest";

// spend() with the database replaced by an in-memory list of usage events.
vi.mock("server-only", () => ({}));
type Event = { userId: string; kind: string; createdAt: Date };
let events: Event[] = [];
type Where = { userId: string; kind?: string; createdAt?: { lt: Date } };
const matches = (e: Event, w: Where) => e.userId === w.userId && (!w.kind || e.kind === w.kind) && (!w.createdAt || e.createdAt < w.createdAt.lt);
vi.mock("@/lib/db", () => ({
  db: {
    $transaction: (ops: Promise<unknown>[]) => Promise.all(ops),
    usageEvent: {
      deleteMany: async ({ where }: { where: Where }) => { events = events.filter((e) => !matches(e, where)); },
      count: async ({ where }: { where: Where }) => events.filter((e) => matches(e, where)).length,
      create: async ({ data }: { data: Omit<Event, "createdAt"> }) => { events.push({ ...data, createdAt: new Date() }); },
    },
  },
}));

const { spend } = await import("@/lib/usage");
const { DAILY_LIMITS } = await import("@/lib/limits");
const { UserError } = await import("@/lib/errors");
const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000);

describe("spend", () => {
  beforeEach(() => { events = []; });

  it("allows up to the daily limit, then refuses with a plain message", async () => {
    for (let i = 0; i < DAILY_LIMITS.explain; i++) await spend("u1", "explain");
    const refused = spend("u1", "explain");
    await expect(refused).rejects.toBeInstanceOf(UserError);
    await expect(spend("u1", "explain")).rejects.toThrow(`You’ve used Explain ${DAILY_LIMITS.explain} times in the last day`);
  });

  it("counts each kind and each person separately", async () => {
    for (let i = 0; i < DAILY_LIMITS.export; i++) await spend("u1", "export");
    await expect(spend("u1", "export")).rejects.toThrow();
    await expect(spend("u1", "question")).resolves.toBeUndefined();
    await expect(spend("u2", "export")).resolves.toBeUndefined();
  });

  it("forgets uses older than a day, and deletes them", async () => {
    events = Array.from({ length: DAILY_LIMITS.upload }, () => ({ userId: "u1", kind: "upload", createdAt: hoursAgo(25) }));
    await expect(spend("u1", "upload")).resolves.toBeUndefined();
    expect(events).toHaveLength(1);
  });
});
