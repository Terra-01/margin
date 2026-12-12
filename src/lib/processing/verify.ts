import type { OverviewDraft } from "../ai/types";
import { quoteIsInPassage } from "../domain/text";

/** `from` names the change (amendment) a line comes from, when it isn't the main document. */
type At = { page: number | null; from?: string };
export type Overview = {
  lead: ({ text: string; passageId: string; quote: string } & At) | null;
  summary: ({ text: string; passageId: string; quote: string } & At)[];
  sections: ({ title: string; passageId: string } & At)[];
  terms: ({ term: string; meaning: string; passageId: string | null; quote: string | null } & At)[];
  questions: string[];
};

/** Keep only overview lines whose quotes really appear in the passage they cite. */
export function verifyOverview(d: OverviewDraft, rows: { id: string; text: string; page: number | null; from?: string }[]): Overview {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const ok = (id: string | null, quote: string | null) => !!id && !!quote && byId.has(id) && quoteIsInPassage(quote, byId.get(id)!.text);
  const page = (id: string | null): At => {
    const r = id ? byId.get(id) : undefined;
    return r?.from ? { page: r.page, from: r.from } : { page: r?.page ?? null };
  };
  return {
    lead: d.lead && ok(d.lead.passageId, d.lead.quote) ? { ...d.lead, ...page(d.lead.passageId) } : null,
    summary: d.summary.filter((s) => ok(s.passageId, s.quote)).map((s) => ({ ...s, ...page(s.passageId) })),
    sections: d.sections.filter((s) => byId.has(s.passageId)).slice(0, 10).map((s) => ({ ...s, ...page(s.passageId) })),
    terms: d.terms.slice(0, 4).map((t) =>
      ok(t.passageId, t.quote) ? { ...t, ...page(t.passageId) } : { term: t.term, meaning: t.meaning, passageId: null, quote: null, page: null },
    ),
    questions: d.questions.slice(0, 3),
  };
}
