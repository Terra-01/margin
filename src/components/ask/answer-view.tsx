import { Eye, FileX, Info, Layers, Plus, Scale } from "lucide-react";
import Link from "next/link";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { KindDot } from "@/components/kind";
import { CitationChip } from "@/components/sources/citation-chip";
import type { SourceRef } from "@/components/sources/source-context";
import { Button } from "@/components/ui/button";
import type { AnswerPayload, Source } from "@/lib/rag/answer";
import { changeLabel, changeNote, chipLabel, unnamedChange } from "@/lib/ui/labels";
import { cn } from "@/lib/utils";
import { ChangeNote, type ChangePart } from "./change-note";
import { CompareButton } from "./compare-button";
import { CopyAnswer } from "./copy-answer";
import { RelatedRow } from "./related-row";

const STATE = { searched: "I looked at every page", reading: "I'm still reading it", unreadable: "I couldn't read it" };
const CARD = "rounded-card border border-hair bg-panel";
const LABEL = "text-[13px] text-muted-foreground";

/** Per document, the changes in use on top of its main copy, each with its first part. */
export type DocChanges = Record<string, { versionId: string; label: string; firstPartId: string | null }[]>;

/** `inUse`: ids of the copies answers use today, so an old answer never calls a replaced copy the newest.
 *  `changes`: documents with a change in use, so a point citing the main copy says the change wins (no AI needed).
 *  `changeNames`: each cited change's own name by version id, so a change's page 1 is never called the document's. */
export function AnswerView({ payload, inUse, changes = {}, changeNames = {} }: { payload: AnswerPayload; inUse: Set<string>; changes?: DocChanges; changeNames?: Record<string, string> }) {
  /** A change's name: from the server, else the one saved with the answer (null when it has none). */
  const nameOf = (s: Source) => (s.versionId && changeNames[s.versionId]) || (unnamedChange(s.version) ? null : s.version);
  /** "Page 4 of Shop lease", or for a change "Page 1 of the change “Notice period”"; `full` adds what it changes. */
  const label = (s: Source, full = false) => (s.isAmendment ? changeLabel(nameOf(s), s.documentTitle, s.page, s.heading, full) : chipLabel(s.documentTitle, s.page, s.heading));
  /** How "Where this came from" names a change: its change “Notice period”, or "a change". */
  const itsChange = (s: Source) => (nameOf(s) ? `its change “${nameOf(s)}”` : "a change");

  if (payload.status === "source_deleted")
    return (
      <EmptyState icon={FileX} title="The document behind this answer was deleted.">
        Its quotes went with it, so I can&apos;t show this answer any more. Ask again to get a new one.
      </EmptyState>
    );

  const { sources } = payload;
  if (payload.status === "not_found") {
    const closest = payload.closest && sources[payload.closest.passageId];
    return (
      <div className="flex flex-col gap-6">
        <EmptyState
          art={<Art name="answer-not-found" decorative className="w-[168px] max-md:w-[136px]" sizes="168px" />}
          title="I couldn't find this in your documents."
          className="py-6 md:py-8"
          actions={<Button size="xl" variant="outline" asChild><Link href="/documents?add=1"><Plus />Add a document</Link></Button>}
        >
          None of the parts I read answer it, so rather than guess, I&apos;m stopping here.
        </EmptyState>
        {payload.searched.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className={LABEL}>What I searched</h2>
            <ul className={cn(CARD, "divide-y divide-hair px-4")}>
              {payload.searched.map((d) => (
                <li key={d.documentId} className="flex min-h-12 items-start gap-3 py-3">
                  <KindDot kind={d.kind} className="mt-2" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] text-ink text-pretty">{d.title}</span>
                    <span className={cn("text-[13px]", d.state === "unreadable" ? "text-[color:var(--c-amber-ink)]" : "text-muted-foreground")}>{STATE[d.state]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {closest && payload.closest && (
          <section className="flex flex-col gap-2">
            <h2 className={LABEL}>The closest part I found</h2>
            <div className={cn(CARD, "flex flex-col gap-3 p-4 md:p-5")}>
              <p className="text-[15px] leading-relaxed text-ink text-pretty">“{payload.closest.quote}”</p>
              <div><CitationChip refTo={{ passageId: closest.passageId, quote: payload.closest.quote }} kind={closest.kind} label={label(closest)} fullLabel={label(closest, true)} /></div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // Every source in reading order, so the sheet can step through them ("Part 2 of 5").
  const list: SourceRef[] = [];
  const seen = new Set<string>();
  const push = (passageId: string, quote: string) => !seen.has(passageId) && seen.add(passageId) && list.push({ passageId, quote });
  payload.claims.forEach((c) => c.citations.forEach((ci) => push(ci.passageId, ci.quote)));
  payload.related.forEach((r) => push(r.passageId, r.quote));

  // Where it came from, one entry per document: which copy, and any changes the answer used.
  const usedDocs = new Map<string, { title: string; copy?: string; changes: string[] }>();
  for (const s of Object.values(sources)) {
    const d = usedDocs.get(s.documentId) ?? { title: s.documentTitle, changes: [] };
    if (s.isAmendment) {
      if (!d.changes.includes(itsChange(s))) d.changes.push(itsChange(s));
    } else if (s.versionId) d.copy = inUse.has(s.versionId) ? "the newest copy" : "an older copy, since replaced";
    usedDocs.set(s.documentId, d);
  }
  const whereFrom = [...usedDocs.values()].map((d) => {
    const parts = [d.copy, ...d.changes].filter(Boolean);
    return parts.length ? `${d.title} (${parts.join(" and ")})` : d.title;
  });
  const copyText = [
    `${payload.lead} ${payload.claims.map((c) => c.text).join(" ")}`.trim(),
    "",
    "Sources:",
    ...list.map((r) => `- “${r.quote}” (${sources[r.passageId] ? label(sources[r.passageId], true) : ""})`),
  ].join("\n");
  // A point that cites a document's main copy, when that document has a change it doesn't also cite. If the answer
  // quoted that change (its related parts were checked word for word when it was saved), the quote goes right under the
  // point, so the clause that wins is read with the one it overrides.
  const changedDocs = (citations: { passageId: string }[]) => {
    const cited = citations.map((ci) => sources[ci.passageId]).filter(Boolean);
    return [...new Set(cited.filter((s) => !s.isAmendment && changes[s.documentId]).map((s) => s.documentId))]
      .filter((id) => !cited.some((s) => s.isAmendment && s.documentId === id))
      .map((id) => {
        const inUseChanges = new Set(changes[id].map((c) => c.versionId));
        const parts: ChangePart[] = payload.related.flatMap((r) => {
          const s = sources[r.passageId];
          return s?.isAmendment && s.documentId === id && s.versionId && inUseChanges.has(s.versionId)
            ? [{ refTo: { passageId: r.passageId, quote: r.quote }, list, kind: s.kind, label: label(s), fullLabel: label(s, true) }]
            : [];
        });
        return { id, title: cited.find((s) => s.documentId === id)!.documentTitle, list: changes[id], parts };
      });
  };
  const notes = payload.claims.map((c) => changedDocs(c.citations));
  const underPoints = new Set(notes.flatMap((n) => n.flatMap((d) => d.parts.map((p) => p.refTo.passageId))));
  const related = payload.related.filter((r) => !underPoints.has(r.passageId));
  const conflict = payload.conflict;
  const applies = conflict && sources[conflict.appliesPassageId];
  const replaced = conflict && sources[conflict.replacedPassageId];

  return (
    <div className="flex flex-col gap-6">
      <article className={cn(CARD, "flex flex-col p-5 md:p-6")}>
        <p className={LABEL}>From your documents</p>
        {payload.lead && <p className="mt-2 text-[18px] leading-[1.55] font-medium text-ink text-pretty md:text-[19px]">{payload.lead}</p>}
        {payload.claims.length > 0 && (
          <ul className={cn("flex flex-col", payload.lead && "mt-4 border-t border-hair")}>
            {payload.claims.map((c, i) => (
              <li key={i} className="flex flex-col gap-2 border-b border-hair py-4 last:border-b-0 last:pb-0">
                <p className="text-[16px] leading-[1.65] text-ink text-pretty">{c.text}</p>
                <div className="flex flex-wrap gap-1.5">
                  {c.citations.map((ci) => {
                    const s = sources[ci.passageId];
                    return s ? <CitationChip key={ci.passageId} refTo={{ passageId: ci.passageId, quote: ci.quote }} list={list} kind={s.kind} label={label(s)} fullLabel={label(s, true)} /> : null;
                  })}
                </div>
                {notes[i].map((d) => (
                  <ChangeNote key={d.id} text={changeNote(d.title, d.list.map((x) => x.label))} firstPartId={d.list[0].firstPartId} parts={d.parts} />
                ))}
              </li>
            ))}
          </ul>
        )}
      </article>

      {whereFrom.length > 0 && (
        <p className="-mt-2 flex items-start gap-2 px-1 text-[14px] leading-snug text-ink-soft">
          <Layers className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
          <span>Where this came from: {whereFrom.join("; ")}.</span>
        </p>
      )}

      {conflict && applies && replaced && (
        <section aria-label="Your documents disagree here" className="flex flex-col gap-4 rounded-card border border-[color:color-mix(in_oklab,var(--c-amber)_35%,transparent)] bg-[var(--c-amber-wash)] p-5 md:p-6">
          <p className="flex items-center gap-2.5 text-[16px] font-medium text-[color:var(--c-amber-ink)]">
            <Scale className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />Your documents disagree here
          </p>
          <p className="text-[15px] leading-relaxed text-ink text-pretty">{conflict.summary}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { s: applies, tag: "This one counts", why: applies.isAmendment ? "It's a change made later, so it wins where they disagree." : "It's the newer one, so it wins where they disagree.", wins: true },
              { s: replaced, tag: "This one gives way", why: "Where the two disagree, I don't use it.", wins: false },
            ].map(({ s, tag, why, wins }) => (
              <div key={s.passageId} className="flex flex-col gap-2 rounded-[12px] border border-hair bg-raised p-4">
                <span className={cn("w-fit rounded-tag px-2 py-0.5 text-[12.5px] font-medium", wins ? "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]" : "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]")}>{tag}</span>
                <span className="text-[14px] leading-snug text-ink-soft text-pretty">{why}</span>
                <div><CitationChip refTo={{ passageId: s.passageId, quote: s.quote }} kind={s.kind} label={label(s)} fullLabel={label(s, true)} /></div>
              </div>
            ))}
          </div>
          <p className="text-[14px] font-medium text-ink">This may affect your money, so check it in writing before you act on it.</p>
          <div><CompareButton applies={{ passageId: applies.passageId, quote: applies.quote }} replaced={{ passageId: replaced.passageId, quote: replaced.quote }} /></div>
        </section>
      )}

      {related.length > 0 && (
        <section className={cn(CARD, "flex flex-col gap-1 p-2")}>
          <p className="flex items-center gap-2 px-3 pt-2 pb-1 text-[15px] font-medium text-ink"><Eye className="size-4" strokeWidth={1.8} aria-hidden />Worth checking before you rely on this</p>
          {related.map((r) => {
            const s = sources[r.passageId];
            return s ? <RelatedRow key={r.passageId} text={r.text} label={label(s)} kind={s.kind} refTo={{ passageId: r.passageId, quote: r.quote }} list={list} /> : null;
          })}
        </section>
      )}

      <div className="-ml-3 flex flex-wrap items-center gap-2"><CopyAnswer text={copyText} /></div>
      <p className="flex items-start gap-2 px-1 text-[13px] leading-snug text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
        I&apos;m an AI, not a lawyer or an adviser. For a big decision, check with a professional.
      </p>
      {payload.engine === "offline" && (
        <p className="rounded-row bg-[var(--c-fill)] p-3 text-[13px] text-ink-soft">I&apos;m in a simple offline mode for now, so this answer is a word match. Every quote is still checked word for word.</p>
      )}
    </div>
  );
}
