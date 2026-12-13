import { describe, expect, it } from "vitest";
import { keywords, quoteIsInPassage, splitSentences, words } from "@/lib/domain/text";

const passage = "7.3 We will pay for refrigerated stock that spoils because of a failure of the public power supply, up to $2,500 for any one claim.";

describe("quoteIsInPassage", () => {
  it("accepts a verbatim quote, ignoring case, spacing and curly quotes", () => {
    expect(quoteIsInPassage("We will pay for refrigerated stock that spoils", passage)).toBe(true);
    expect(quoteIsInPassage("we  will pay for\nREFRIGERATED stock", passage)).toBe(true);
    expect(quoteIsInPassage("“We will pay for refrigerated stock”", passage)).toBe(true);
  });
  it("rejects anything not in the passage", () => {
    expect(quoteIsInPassage("We will pay for all stock that spoils", passage)).toBe(false);
    expect(quoteIsInPassage("up to $5,000 for any one claim", passage)).toBe(false);
  });
  it("rejects fragments too short to mean anything", () => {
    expect(quoteIsInPassage("We will", passage)).toBe(false);
  });
});

describe("splitSentences / keywords", () => {
  it("splits on sentence ends and drops stop words", () => {
    expect(splitSentences("One here. Two there? Three.")).toEqual(["One here.", "Two there?", "Three."]);
    expect(keywords("Who pays for the repairs?")).toEqual(["who", "pay", "repair"]);
  });
});

describe("words", () => {
  it("keeps plurals whole, so Postgres stems them the same way it stemmed the documents", () => {
    expect(words("What fees are on the leases for the premises?")).toEqual(["what", "fees", "leases", "premises"]);
  });
});
