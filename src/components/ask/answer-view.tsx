import { Eye, FileX, Info, Layers, Plus, SearchX, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { EmptyState } from "@/components/empty-state";
import { KindDot } from "@/components/kind";
import { CitationChip } from "@/components/sources/citation-chip";
import type { SourceRef } from "@/components/sources/source-context";
import { Button } from "@/components/ui/button";
import type { AnswerPayload, Source } from "@/lib/rag/answer";
import { chipLabel } from "@/lib/ui/labels";
import { CompareButton } from "./compare-button";
import { CopyAnswer } from "./copy-answer";
import { RelatedRow } from "./related-row";

const label = (s: Source) => chipLabel(s.documentTitle, s.kind, s.page, s.heading);
const STATE = { searched: "Searched every page", reading: "Still being read", unreadable: "Couldn't read" };

/** `inUse`: ids of the versions answers use today, so an old answer never calls a replaced version current. */
export function AnswerView({ payload, inUse }: { payload: AnswerPayload; inUse: Set<string> }) {
  if (payload.status === "source_deleted")
    return (
      <EmptyState icon={FileX} title="The document behind this answer was deleted.">
        Its quotes were removed along with it, so this answer can no longer be shown.
      </EmptyState>
    );

  const { sources } = payload;
  if (payload.status === "not_found") {
    const closest = payload.closest && sources[payload.closest.passageId];
    return (
      <div className="flex flex-col gap-5">
        <EmptyState
          icon={SearchX}
          title="I couldn't find this in your documents."
          actions={
            <>
              <Button size="xl" asChild><Link href="/documents?add=1"><Plus />Add a document</Link></Button>
              <Button size="xl" variant="outline" asChild><Link href="/ask">Ask something else</Link></Button>
            </>
          }
        >
          None of the passages I searched answer it, so rather than guess, I&apos;m stopping here.
        </EmptyState>
        {payload.searched.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">What I searched</h2>
            <ul className="divide-y rounded-2xl border bg-card px-4">
              {payload.searched.map((d) => (
                <li key={d.documentId} className="flex min-h-12 items-start gap-3 py-2.5">
                  <KindDot kind={d.kind} className="mt-2" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-pretty">{d.title}</span>
                    <span className={d.state === "unreadable" ? "text-sm text-warning" : "text-sm text-muted-foreground"}>{STATE[d.state]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {closest && payload.closest && (
          <section className="flex flex-col gap-2">
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">The closest passage</h2>
            <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
              <p className="text-pretty">“{payload.closest.quote}”</p>
              <div><CitationChip refTo={{ passageId: closest.passageId, quote: payload.closest.quote }} kind={closest.kind} label={label(closest)} className="mx-0" /></div>
            </div>
          </section>
        )}
      </div>
    );
  }

  const list: SourceRef[] = [];
  const seen = new Set<string>();
  const push = (passageId: string, quote: string) => !seen.has(passageId) && seen.add(passageId) && list.push({ passageId, quote });
  payload.claims.forEach((c) => c.citations.forEach((ci) => push(ci.passageId, ci.quote)));
  payload.related.forEach((r) => push(r.passageId, r.quote));

  // One entry per document, naming its current version and any changes (amendments) the answer used.
  const usedDocs = new Map<string, { title: string; current?: string; changes: Set<string> }>();
  for (const s of Object.values(sources)) {
    const d = usedDocs.get(s.documentId) ?? { title: s.documentTitle, changes: new Set<string>() };
    if (s.isAmendment) d.changes.add(s.version === "Amendment" ? "an amendment" : `the amendment “${s.version}”`);
    else d.current = !s.versionId ? s.version : inUse.has(s.versionId) ? `${s.version} (current)` : `${s.version} (since replaced)`;
    usedDocs.set(s.documentId, d);
  }
  const copyText = [
    `${payload.lead} ${payload.claims.map((c) => c.text).join(" ")}`.trim(),
    "",
    "Sources:",
    ...list.map((r) => `- “${r.quote}” (${sources[r.passageId] ? `${sources[r.passageId].documentTitle}${sources[r.passageId].page ? `, p.${sources[r.passageId].page}` : ""}` : ""})`),
  ].join("\n");
  const conflict = payload.conflict;
  const applies = conflict && sources[conflict.appliesPassageId];
  const replaced = conflict && sources[conflict.replacedPassageId];

  return (
    <div className="flex flex-col gap-6">
      <article className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">From your documents</p>
        <p className="text-lg leading-[1.75] text-pretty sm:text-xl sm:leading-[1.75]">
          {payload.lead && <strong className="font-semibold">{payload.lead} </strong>}
          {payload.claims.map((c, i) => (
            <Fragment key={i}>
              {c.text}
              {c.citations.map((ci) => {
                const s = sources[ci.passageId];
                return s ? <CitationChip key={ci.passageId + i} refTo={{ passageId: ci.passageId, quote: ci.quote }} list={list} kind={s.kind} label={label(s)} /> : null;
              })}{" "}
            </Fragment>
          ))}
        </p>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Layers className="mt-0.5 size-4 shrink-0" aria-hidden />
          Answered from {[...usedDocs.values()].map((d) => `${d.title}: ${[d.current, ...d.changes].filter(Boolean).join(" and ")}`).join("; ")}.
        </p>
      </article>

      {conflict && applies && replaced && (
        <section className="flex flex-col gap-4 rounded-2xl border border-warning/30 bg-warning-tint p-4 sm:p-5">
          <p className="flex items-center gap-2.5 font-semibold text-warning"><TriangleExclamationPoint className="size-5 shrink-0" aria-hidden />Two of your documents say different things</p>
          <p className="text-pretty">{conflict.summary}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[{ s: applies, tag: "Applies", cls: "bg-success-tint text-success" }, { s: replaced, tag: "Replaced where they disagree", cls: "bg-muted text-muted-foreground" }].map(({ s, tag, cls }) => (
              <div key={s.passageId} className="flex flex-col gap-2 rounded-xl border bg-card p-3.5">
                <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{tag}</span>
                <span className="text-sm text-muted-foreground">{s.documentTitle} · {s.version}</span>
                <div><CitationChip refTo={{ passageId: s.passageId, quote: s.quote }} kind={s.kind} label={label(s)} className="mx-0" /></div>
              </div>
            ))}
          </div>
          <p className="font-medium">Because this may affect your money, confirm it in writing before you act on it.</p>
          <div><CompareButton applies={{ passageId: applies.passageId, quote: applies.quote }} replaced={{ passageId: replaced.passageId, quote: replaced.quote }} /></div>
        </section>
      )}

      {payload.related.length > 0 && (
        <section className="flex flex-col gap-1 rounded-2xl border bg-card p-2.5">
          <p className="flex items-center gap-2 px-2.5 pt-1.5 pb-1 font-semibold"><Eye className="size-5" aria-hidden />Worth checking before you rely on this</p>
          {payload.related.map((r) => {
            const s = sources[r.passageId];
            return s ? <RelatedRow key={r.passageId} text={r.text} label={label(s)} kind={s.kind} refTo={{ passageId: r.passageId, quote: r.quote }} list={list} /> : null;
          })}
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="-ml-4"><CopyAnswer text={copyText} /></div>
      </div>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        Not legal, insurance or financial advice. For a big decision, check with a professional.
      </p>
      {payload.engine === "offline" && (
        <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">Offline answer mode: the AI isn&apos;t connected yet, so this answer is a simple keyword match. Citations are still checked word for word.</p>
      )}
    </div>
  );
}
