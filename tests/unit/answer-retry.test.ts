import { beforeEach, describe, expect, it, vi } from "vitest";

// answerQuestion with its database, search and AI replaced, to check what it does with a quote-less draft.
vi.mock("server-only", () => ({}));
const passage = {
  id: "p1", page: 2, heading: "Sick pay", text: "Sick pay is paid from the fourth day of absence.",
  documentId: "d1", document: { title: "Staff handbook", kind: "handbook" }, version: { role: "original", label: null, number: 1, createdAt: new Date() },
};
vi.mock("@/lib/rag/retrieve", () => ({ retrieve: async () => [passage] }));
vi.mock("@/lib/db", () => ({
  db: { document: { findMany: async () => [] }, question: { create: async ({ data }: { data: unknown }) => data } },
}));
const answer = vi.fn();
vi.mock("@/lib/ai", () => ({ ai: () => ({ answer }) }));

const { answerQuestion } = await import("@/lib/rag/answer");
const cited = { status: "answered", lead: "No.", claims: [{ text: "Sick pay starts on day four.", citations: [{ passageId: "p1", quote: "Sick pay is paid from the fourth day of absence." }] }], related: [], conflict: null };

describe("answerQuestion", () => {
  beforeEach(() => answer.mockReset());

  it("asks once more when the AI answers without a usable quote, instead of saying not found", async () => {
    answer.mockResolvedValueOnce({ ...cited, claims: [{ text: "Sick pay starts on day four.", citations: [] }] }).mockResolvedValueOnce(cited);
    const q = (await answerQuestion("u1", "staff off sick do i pay them from day 1", null)) as unknown as { status: string };
    expect(answer).toHaveBeenCalledTimes(2);
    expect(q.status).toBe("answered");
  });

  it("does not ask twice when the AI says not found", async () => {
    answer.mockResolvedValueOnce({ status: "not_found", lead: "", claims: [], related: [], conflict: null });
    const q = (await answerQuestion("u1", "is the van insured", null)) as unknown as { status: string };
    expect(answer).toHaveBeenCalledTimes(1);
    expect(q.status).toBe("not_found");
  });

  it("still says not found if the second try has no usable quote either", async () => {
    const bad = { ...cited, claims: [{ text: "Made up.", citations: [{ passageId: "p1", quote: "words that are not in the passage at all" }] }] };
    answer.mockResolvedValue(bad);
    const q = (await answerQuestion("u1", "staff off sick do i pay them from day 1", null)) as unknown as { status: string };
    expect(answer).toHaveBeenCalledTimes(2);
    expect(q.status).toBe("not_found");
  });
});
