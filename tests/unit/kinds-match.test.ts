import { describe, expect, it } from "vitest";
import { guessKind, titleFromFileName } from "@/lib/domain/kinds";
import { findLikelyMatch, nameSimilarity } from "@/lib/domain/match";
import { fuse } from "@/lib/domain/rank";

describe("guessKind", () => {
  it("reads the file name first, then the text", () => {
    expect(guessKind("shop_lease_2026.pdf")).toBe("lease");
    expect(guessKind("Business insurance policy.pdf")).toBe("insurance");
    expect(guessKind("flour supply agreement.docx")).toBe("contract");
    expect(guessKind("scan001.pdf", "The Employee handbook sets out holiday rules")).toBe("handbook");
    expect(guessKind("scan001.pdf")).toBe("other");
  });
  it("makes readable titles", () => {
    expect(titleFromFileName("shop_lease-2026.pdf")).toBe("Shop lease 2026");
  });
});

describe("version matching", () => {
  const docs = [
    { id: "1", title: "Business insurance policy", kind: "insurance" },
    { id: "2", title: "Shop lease 14 Mill Street", kind: "lease" },
  ];
  it("spots a newer copy of an existing document", () => {
    expect(findLikelyMatch("Business insurance policy 2027-28.pdf", "insurance", docs)?.id).toBe("1");
    expect(findLikelyMatch("shop lease renewal.pdf", "lease", docs)?.id).toBe("2");
  });
  it("does not match unrelated files", () => {
    expect(findLikelyMatch("Staff handbook.pdf", "handbook", docs)).toBeNull();
    expect(nameSimilarity("final.pdf", "copy.pdf")).toBe(0);
  });
});

describe("fuse", () => {
  it("ranks items found by both searches first", () => {
    expect(fuse([["a", "b", "c"], ["c", "d", "a"]], 60, 3)[0]).toBe("a");
  });
});
