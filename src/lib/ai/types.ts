import { z } from "zod";

export const Citation = z.object({ passageId: z.string(), quote: z.string() });

export const AnswerDraft = z.object({
  status: z.enum(["answered", "not_found"]),
  lead: z.string().describe("The direct answer in a few words, e.g. 'Yes, in most cases.' Empty if not found."),
  claims: z
    .array(z.object({ text: z.string(), citations: z.array(Citation).describe("At least one. A claim without a word-for-word quote is thrown away.") }))
    .describe("The supporting detail, each sentence cited. Add to the lead; never repeat it in other words."),
  related: z.array(z.object({ text: z.string(), passageId: z.string(), quote: z.string() })).describe("Conditions, exceptions or deadlines the reader should check."),
  conflict: z
    .object({ summary: z.string(), appliesPassageId: z.string(), replacedPassageId: z.string() })
    .nullable()
    .describe("Only when two passages disagree about the thing asked, so the answer depends on which applies. Null for disagreements about anything else."),
});
export type AnswerDraft = z.infer<typeof AnswerDraft>;

export const OverviewDraft = z.object({
  lead: z.object({ text: z.string(), passageId: z.string(), quote: z.string() }).nullable().describe("The single most useful fact, e.g. a renewal date or notice period."),
  summary: z.array(z.object({ text: z.string(), passageId: z.string(), quote: z.string() })),
  sections: z.array(z.object({ title: z.string(), passageId: z.string() })),
  terms: z.array(z.object({ term: z.string(), meaning: z.string(), passageId: z.string().nullable(), quote: z.string().nullable() })),
  questions: z.array(z.string()),
});
export type OverviewDraft = z.infer<typeof OverviewDraft>;

export const Explanation = z.object({ headline: z.string(), body: z.string() });
export type Explanation = z.infer<typeof Explanation>;

export type PassageForAI = {
  id: string;
  documentTitle: string;
  kind: string;
  page: number | null;
  heading: string | null;
  versionNote: string;
  text: string;
};

export interface AI {
  embed(texts: string[]): Promise<number[][]>;
  answer(question: string, passages: PassageForAI[]): Promise<AnswerDraft>;
  overview(doc: { title: string; kind: string }, passages: PassageForAI[]): Promise<OverviewDraft>;
  explain(text: string): Promise<Explanation>;
}

export const EMBEDDING_DIMS = 1536;
