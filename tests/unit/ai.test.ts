import { describe, expect, it } from "vitest";
import { mockAI } from "@/lib/ai/mock";
import { quoteIsInPassage } from "@/lib/domain/text";
import { verifyOverview } from "@/lib/processing/verify";

const passages = [
  { id: "p1", documentTitle: "Shop lease", kind: "lease", page: 13, heading: "8. Repairs", versionNote: "current version", text: "8.1 The Landlord shall keep the structure, heating and hot water systems in good repair and working order." },
  { id: "p2", documentTitle: "Shop lease", kind: "lease", page: 21, heading: "12. Ending this lease", versionNote: "current version", text: "12.1 The Tenant may end this Lease by giving not less than six months' written notice." },
];

describe("offline AI", () => {
  const ai = mockAI();
  it("answers with quotes that really appear in the passage", async () => {
    const a = await ai.answer("Who keeps the heating in repair?", passages);
    expect(a.status).toBe("answered");
    const c = a.claims[0].citations[0];
    expect(quoteIsInPassage(c.quote, passages.find((p) => p.id === c.passageId)!.text)).toBe(true);
  });
  it("says not found instead of guessing", async () => {
    const a = await ai.answer("Does my insurance cover the delivery van?", passages);
    expect(a.status).toBe("not_found");
    expect(a.claims).toEqual([]);
  });
  it("embeds similar texts closer than unrelated ones", async () => {
    const [q, near, far] = await ai.embed(["heating repair landlord", passages[0].text, "delivery van insurance"]);
    const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
    expect(dot(q, near)).toBeGreaterThan(dot(q, far));
  });
});

describe("verifyOverview", () => {
  it("drops lines whose quotes are not in the passage", () => {
    const rows = passages.map((p) => ({ id: p.id, text: p.text, page: p.page }));
    const v = verifyOverview(
      {
        lead: { text: "You can leave with six months' notice.", passageId: "p2", quote: "may end this Lease by giving not less than six months' written notice" },
        summary: [
          { text: "The landlord fixes heating.", passageId: "p1", quote: "The Landlord shall keep the structure, heating" },
          { text: "Invented", passageId: "p1", quote: "The Landlord pays all bills forever" },
        ],
        sections: [{ title: "Repairs", passageId: "p1" }, { title: "Ghost", passageId: "nope" }],
        terms: [{ term: "Notice", meaning: "Telling them in advance", passageId: "p2", quote: "not a real quote here at all" }],
        questions: ["a", "b", "c", "d"],
      },
      rows,
    );
    expect(v.lead?.page).toBe(21);
    expect(v.summary).toHaveLength(1);
    expect(v.sections).toHaveLength(1);
    expect(v.terms[0].passageId).toBeNull();
    expect(v.questions).toHaveLength(3);
  });
});
