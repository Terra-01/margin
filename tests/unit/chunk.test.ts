import { describe, expect, it } from "vitest";
import { chunkBlocks, looksScanned } from "@/lib/domain/chunk";

const words = (n: number, w = "rent") => Array.from({ length: n }, () => w).join(" ") + ".";

describe("chunkBlocks", () => {
  it("never mixes pages and keeps the page number", () => {
    const chunks = chunkBlocks([{ page: 1, text: words(50) }, { page: 2, text: words(50) }]);
    expect(chunks.map((c) => c.page)).toEqual([1, 2]);
  });
  it("remembers the nearest heading", () => {
    const chunks = chunkBlocks([{ page: 3, text: `8. Repairs\n\n${words(120, "landlord")}` }]);
    expect(chunks[0].heading).toBe("8. Repairs");
  });
  it("splits long text into passages under the word limit", () => {
    const chunks = chunkBlocks([{ page: 1, text: Array.from({ length: 8 }, () => words(100)).join("\n\n") }]);
    expect(chunks.length).toBeGreaterThan(2);
    for (const c of chunks) expect(c.text.split(" ").length).toBeLessThanOrEqual(400);
  });
  it("uses the heading from Word documents", () => {
    const chunks = chunkBlocks([{ page: null, heading: "Holiday", text: words(90) }]);
    expect(chunks[0]).toMatchObject({ page: null, heading: "Holiday" });
  });
});

describe("looksScanned", () => {
  it("flags pages with almost no text", () => {
    expect(looksScanned(["", " ", "12"])).toBe(true);
    expect(looksScanned([words(200)])).toBe(false);
  });

  it("reads a short one-page letter, such as a side letter", () => {
    expect(looksScanned(["With effect from 20 November 2026, clause 12.1 of the Lease is varied so that the notice period for the Tenant is three months."])).toBe(false);
  });
});

describe("PDF lines", () => {
  it("separates a heading line from the clause under it, and joins wrapped lines", () => {
    const text = "Section 7 - Spoilage of stock\n7.1 In this Section, stock means food held for sale.\n7.3 We will pay for refrigerated stock that spoils, up to\n$2,500 for any one claim.";
    const chunks = chunkBlocks([{ page: 19, text }]);
    expect(chunks[0].heading).toBe("Section 7 - Spoilage of stock");
    expect(chunks[0].text).not.toContain("Section 7");
    expect(chunks[0].text).toContain("up to $2,500 for any one claim.");
  });
});
