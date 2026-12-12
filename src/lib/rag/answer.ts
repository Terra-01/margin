import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { ai, type PassageForAI } from "../ai";
import type { AnswerDraft } from "../ai/types";
import { db } from "../db";
import { quoteIsInPassage, splitSentences } from "../domain/text";
import { env } from "../env";
import { currentVersion, versionLabel, versionNote } from "../versions";
import { retrieve, type Retrieved } from "./retrieve";

export type Source = {
  passageId: string; documentId: string; documentTitle: string; kind: string;
  page: number | null; heading: string | null; version: string; isAmendment: boolean; quote: string;
};
export type AnswerPayload =
  | { status: "source_deleted" }
  | {
      status: "answered" | "conflict" | "not_found";
      lead: string;
      claims: { text: string; citations: { passageId: string; quote: string }[] }[];
      related: { text: string; passageId: string; quote: string }[];
      conflict: { summary: string; appliesPassageId: string; replacedPassageId: string } | null;
      sources: Record<string, Source>;
      searched: { documentId: string; title: string; kind: string; state: "searched" | "reading" | "unreadable" }[];
      closest: { passageId: string; quote: string } | null;
      engine: "openai" | "offline";
    };

const toAI = (p: Retrieved): PassageForAI => ({
  id: p.id, documentTitle: p.document.title, kind: p.document.kind, page: p.page, heading: p.heading, versionNote: versionNote(p.version), text: p.text,
});

/** Answer from the user's documents only. Every citation is checked word for word before it is kept. */
export async function answerQuestion(userId: string, question: string, scopeDocumentId: string | null) {
  const [passages, docs] = await Promise.all([
    retrieve(userId, question, scopeDocumentId),
    db.document.findMany({ where: { userId, ...(scopeDocumentId ? { id: scopeDocumentId } : {}) }, include: { versions: true } }),
  ]);
  const searched = docs.map((d) => {
    const s = currentVersion(d.versions)?.status;
    return { documentId: d.id, title: d.title, kind: d.kind, state: (s === "ready" ? "searched" : s === "failed" ? "unreadable" : "reading") as "searched" | "reading" | "unreadable" };
  });

  const byId = new Map(passages.map((p) => [p.id, p]));
  const valid = (id: string, quote: string) => byId.has(id) && quoteIsInPassage(quote, byId.get(id)!.text);

  const verified = (d: AnswerDraft | null) =>
    (d?.status === "answered" ? d.claims : [])
      .map((c) => ({ text: c.text, citations: c.citations.filter((ci) => valid(ci.passageId, ci.quote)) }))
      .filter((c) => c.citations.length > 0);
  let draft = passages.length ? await ai().answer(question, passages.map(toAI)) : null;
  let claims = verified(draft);
  // The AI found an answer but none of its quotes survived the word-for-word check (sometimes it leaves them out).
  // Ask once more rather than tell the owner "not found" about something their documents do say.
  if (draft?.status === "answered" && claims.length === 0) {
    draft = await ai().answer(`${question}\n\n(Your previous answer was rejected: every claim needs at least one quote copied word for word from a passage.)`, passages.map(toAI));
    claims = verified(draft);
  }
  const answered = claims.length > 0;
  const related = answered ? (draft?.related ?? []).filter((r) => valid(r.passageId, r.quote)).slice(0, 3) : [];
  // Only warn about a disagreement the answer itself relies on, never one about something else.
  const cited = new Set(claims.flatMap((c) => c.citations.map((ci) => ci.passageId)));
  const c = draft?.conflict;
  const conflict = answered && c && byId.has(c.appliesPassageId) && byId.has(c.replacedPassageId) && (cited.has(c.appliesPassageId) || cited.has(c.replacedPassageId)) ? c : null;
  const top = passages[0];
  const closest = !answered && top ? { passageId: top.id, quote: splitSentences(top.text).find((s) => s.split(" ").length >= 5) ?? top.text.slice(0, 200) } : null;

  const sources: Record<string, Source> = {};
  const addSource = (id: string, quote: string) => {
    const p = byId.get(id);
    if (!p || sources[id]) return;
    sources[id] = {
      passageId: id, documentId: p.documentId, documentTitle: p.document.title, kind: p.document.kind,
      page: p.page, heading: p.heading, version: versionLabel(p.version), isAmendment: p.version.role === "amendment", quote,
    };
  };
  claims.forEach((c) => c.citations.forEach((ci) => addSource(ci.passageId, ci.quote)));
  related.forEach((r) => addSource(r.passageId, r.quote));
  if (conflict) {
    addSource(conflict.appliesPassageId, splitSentences(byId.get(conflict.appliesPassageId)!.text)[0]);
    addSource(conflict.replacedPassageId, splitSentences(byId.get(conflict.replacedPassageId)!.text)[0]);
  }
  if (closest) addSource(closest.passageId, closest.quote);

  const payload: AnswerPayload = {
    status: !answered ? "not_found" : conflict ? "conflict" : "answered",
    lead: answered ? draft!.lead : "",
    claims, related, conflict, sources, searched, closest,
    engine: env.openai ? "openai" : "offline",
  };
  // Every document this answer mentions, cited or only searched, so deleting one can find and scrub it.
  const documentIds = [...new Set([...Object.values(sources).map((s) => s.documentId), ...searched.map((s) => s.documentId)])];
  return db.question.create({
    data: { userId, question, scopeDocumentId, status: payload.status, answer: payload as unknown as Prisma.InputJsonValue, documentIds },
  });
}
