import { keywords, splitSentences } from "../domain/text";
import { EMBEDDING_DIMS, type AI, type AnswerDraft, type OverviewDraft, type PassageForAI } from "./types";

/**
 * Offline stand-in used when OPENAI_API_KEY is not set (local development and tests).
 * It is deliberately simple: keyword matching, with every quote taken verbatim from a passage.
 */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

function embedOne(text: string): number[] {
  const v = new Array<number>(EMBEDDING_DIMS).fill(0);
  for (const w of keywords(text)) v[hash(w) % EMBEDDING_DIMS] += 1;
  const n = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1;
  return v.map((x) => x / n);
}

type Hit = { passage: PassageForAI; sentence: string; score: number };
function bestSentences(question: string, passages: PassageForAI[]): Hit[] {
  const q = new Set(keywords(question));
  const hits: Hit[] = [];
  for (const passage of passages)
    for (const sentence of splitSentences(passage.text)) {
      if (sentence.split(" ").length < 5) continue;
      const score = keywords(sentence).filter((w) => q.has(w)).length;
      if (score > 0) hits.push({ passage, sentence, score });
    }
  return hits.sort((a, b) => b.score - a.score);
}

const QUESTIONS: Record<string, string[]> = {
  lease: ["How much notice do I need to give to leave?", "Who pays for repairs?", "When does the lease end?"],
  insurance: ["What's my deductible?", "What isn't covered?", "How do I make a claim?"],
  contract: ["How can this agreement be ended?", "When can prices change?", "What happens if a delivery is late?"],
  handbook: ["How much holiday do staff get?", "What is the sick pay policy?", "How are complaints handled?"],
  other: ["What is this document about?", "Are there any deadlines?", "Who are the parties?"],
};

export function mockAI(): AI {
  return {
    async embed(texts) {
      return texts.map(embedOne);
    },
    async answer(question, passages): Promise<AnswerDraft> {
      const hits = bestSentences(question, passages);
      const top = hits[0];
      if (!top || top.score < 2) return { status: "not_found", lead: "", claims: [], related: [], conflict: null };
      const second = hits.find((h) => h.passage.id !== top.passage.id || h.sentence !== top.sentence);
      return {
        status: "answered",
        lead: "Here's what your documents say.",
        claims: [{ text: top.sentence, citations: [{ passageId: top.passage.id, quote: top.sentence }] }],
        related: second ? [{ text: second.sentence, passageId: second.passage.id, quote: second.sentence }] : [],
        conflict: null,
      };
    },
    async overview(doc, passages): Promise<OverviewDraft> {
      const first = (p: PassageForAI) => splitSentences(p.text).find((s) => s.split(" ").length >= 6) ?? "";
      const withText = passages.filter((p) => first(p));
      const dated = withText.find((p) => /\b(19|20)\d{2}\b|notice|renew|term|until/i.test(first(p)));
      const lead = dated ?? withText[0];
      const seen = new Set<string>();
      const sections = passages
        .filter((p) => p.heading && !seen.has(p.heading) && seen.add(p.heading))
        .slice(0, 8)
        .map((p) => ({ title: p.heading!, passageId: p.id }));
      const terms = passages
        .flatMap((p) => [...p.text.matchAll(/[“"]([^”"]{3,40})[”"] means ([^.;]{5,140})/g)].map((m) => ({ p, term: m[1], quote: m[0], meaning: m[2] })))
        .slice(0, 4)
        .map((t) => ({ term: t.term, meaning: t.meaning, passageId: t.p.id, quote: t.quote }));
      return {
        lead: lead ? { text: first(lead), passageId: lead.id, quote: first(lead) } : null,
        summary: withText.slice(0, 3).map((p) => ({ text: first(p), passageId: p.id, quote: first(p) })),
        sections,
        terms,
        questions: QUESTIONS[doc.kind] ?? QUESTIONS.other,
      };
    },
    async explain() {
      return {
        headline: "Plain-language explanations need the AI to be connected.",
        body: "Add your OpenAI key to turn this on. Until then, the passage above is shown exactly as written.",
      };
    },
  };
}
