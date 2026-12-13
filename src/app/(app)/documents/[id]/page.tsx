import { ArrowLeft, BookOpen, ExternalLink, FilePen, Files, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionButton } from "@/components/ask/question-button";
import { AddDocumentButton } from "@/components/documents/add-document-button";
import { DeleteButton } from "@/components/documents/delete-button";
import { DocStatus } from "@/components/documents/doc-status";
import { DocumentMenu } from "@/components/documents/document-menu";
import { DocumentTabs } from "@/components/documents/document-tabs";
import { ProcessingCard } from "@/components/documents/processing-card";
import { ProcessingRefresher } from "@/components/documents/processing-refresher";
import { uploadsToday } from "@/components/documents/uploads-used";
import { SOFT_ROW } from "@/components/documents/soft-row";
import { shortDay } from "@/components/documents/words";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { KindDot } from "@/components/kind";
import { Page, PageTitle } from "@/components/page";
import { CitationChip } from "@/components/sources/citation-chip";
import type { SourceRef } from "@/components/sources/source-context";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { getDocument } from "@/lib/documents";
import { KIND_LABEL, titleFromFileName, type Kind } from "@/lib/domain/kinds";
import type { Overview } from "@/lib/processing/process";
import { cn } from "@/lib/utils";
import { activeAmendments, currentVersion, liveVersion } from "@/lib/versions";
import { pages } from "@/lib/ui/labels";

/** A calm card: the panel's tint and one hairline. */
const CARD = "rounded-card bg-panel ring-1 ring-hair";
const H2 = "text-[15px] font-semibold text-ink";

export async function generateMetadata({ params }: PageProps<"/documents/[id]">) {
  const userId = await requireUserId();
  const doc = await getDocument(userId, (await params).id);
  return { title: doc?.title ?? "Document" };
}

export default async function DocumentPage({ params }: PageProps<"/documents/[id]">) {
  const userId = await requireUserId();
  const [doc, uploadsUsed] = await Promise.all([
    getDocument(userId, (await params).id),
    uploadsToday(userId),
  ]);
  if (!doc) notFound();
  const kind = doc.kind as Kind;
  const cur = currentVersion(doc.versions);
  if (!cur) notFound();
  const shown = liveVersion(doc.versions);
  const changes = activeAmendments(doc.versions);
  const target = { documentId: doc.id, title: doc.title, kind };

  return (
    <Page>
      <Button variant="ghost" className="-mb-2 -ml-3 self-start" asChild>
        <Link href="/documents"><ArrowLeft />Documents</Link>
      </Button>
      <PageTitle
        title={doc.title}
        sub={
          <span className="inline-flex flex-wrap items-center gap-x-1.5">
            <KindDot kind={kind} />
            {[KIND_LABEL[kind], shown?.pageCount && pages(shown.pageCount), `added ${shortDay(doc.createdAt)}`].filter(Boolean).join(" · ")}
          </span>
        }
        action={
          <div className="flex items-center gap-2">
            {shown && (
              <Button size="xl" className="flex-1" asChild>
                <Link href={`/ask?scope=${doc.id}`}><MessageCircle />Ask about this</Link>
              </Button>
            )}
            <DocumentMenu documentId={doc.id} title={doc.title} kind={kind} versionCount={doc.versions.length} uploadsUsed={uploadsUsed} />
          </div>
        }
      />

      {!shown && cur.status === "processing" && <ProcessingCard stage={cur.stage} title={doc.title} />}
      {!shown && cur.status === "failed" && (
        <EmptyState
          art={<Art name="couldnt-read" decorative className="w-[168px] max-md:w-[136px]" sizes="168px" />}
          title="I couldn't read this one."
          actions={
            <>
              <AddDocumentButton target={{ ...target, role: "replacement" }} label="Try a different file" uploadsUsed={uploadsUsed} />
              <DeleteButton documentId={doc.id} title={doc.title} kind={kind} versionCount={doc.versions.length} />
            </>
          }
        >
          {cur.error}
        </EmptyState>
      )}

      {shown && cur.id !== shown.id && (
        <div role="status" className={cn("flex flex-col gap-1 rounded-card p-4 text-[15px] text-pretty", cur.status === "failed" ? "bg-amber-wash text-amber-ink" : cn(CARD, "text-ink"))}>
          {cur.status === "failed" ? (
            <>
              <p className="font-medium">I couldn&apos;t read the newer copy.</p>
              <p>{cur.error} Answers still use the copy you had before.</p>
            </>
          ) : (
            <>
              <p className="font-medium">I&apos;m reading the newer copy now.</p>
              <p className="text-ink-soft">About a minute. Until I&apos;m done, answers use the copy you had before.</p>
              <ProcessingRefresher />
            </>
          )}
        </div>
      )}

      {shown && (
        <DocumentTabs
          count={doc.versions.length}
          summary={<SummaryTab documentId={doc.id} kind={kind} overview={shown.overview as Overview | null} changes={changes.map((c) => c.label)} />}
          copies={
            <section aria-label="Copies and changes" className="flex flex-col gap-5">
              <div className={cn(CARD, "flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5")}>
                <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-0.5">
                  <p className="text-[15px] font-medium text-ink">Got a newer copy, or a change?</p>
                  <p className="text-[14px] text-ink-soft text-pretty">Answers use the newest copy, plus any changes to it.</p>
                </div>
                <AddDocumentButton target={target} variant="outline" uploadsUsed={uploadsUsed} />
              </div>
              <ol className="flex flex-col gap-2">
                {doc.versions.map((v) => {
                  const isChange = v.role === "amendment";
                  const inUse = v.id === shown.id;
                  const newer = !isChange && v.number > shown.number;
                  const name = isChange ? v.label || titleFromFileName(v.fileName) : inUse ? (cur.id === shown.id ? "Newest copy" : "Copy in use") : newer ? "Newer copy" : "Older copy";
                  const line =
                    v.status !== "ready" ? null
                    : isChange ? ["Change", v.active ? "wins where they disagree" : "made to an older copy, kept for your records"].join(" · ")
                    : inUse ? "Used for answers"
                    : "Kept for your records";
                  const Mark = isChange ? FilePen : Files;
                  return (
                    <li key={v.id} className={cn(SOFT_ROW, "flex items-start gap-3.5")}>
                      <span aria-hidden className={cn("mt-0.5 grid size-9 shrink-0 place-items-center rounded-row", inUse || (isChange && v.active) ? "bg-deep text-ink" : "bg-panel text-ink-soft")}>
                        <Mark className="size-[18px]" strokeWidth={1.8} />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="text-[15px] font-medium text-ink">{name}</p>
                        {line ? (
                          <p className="text-[14px] text-ink-soft first-letter:uppercase">{line}</p>
                        ) : (
                          <div><DocStatus status={v.status} /></div>
                        )}
                        <p className="truncate text-[13px] text-faint" title={v.fileName}>
                          Added {shortDay(v.createdAt)}{v.pageCount ? ` · ${pages(v.pageCount)}` : ""} · {v.fileName}
                        </p>
                        {v.status === "failed" && (
                          <div className="mt-2 flex flex-col items-start gap-2.5">
                            <p className="text-[14px] text-ink-soft text-pretty">{v.error}</p>
                            <AddDocumentButton target={{ ...target, role: isChange ? "amendment" : "replacement" }} label="Try a different file" variant="outline" uploadsUsed={uploadsUsed} />
                          </div>
                        )}
                        {v.status === "processing" && <ProcessingRefresher />}
                      </div>
                      <Button variant="ghost" size="sm" className="-mr-1 shrink-0" asChild>
                        <a href={`/api/versions/${v.id}/file`} target="_blank" rel="noopener" aria-label={`Open the file for ${name}`}>
                          <ExternalLink aria-hidden />
                          <span className="max-sm:hidden">Open file</span>
                        </a>
                      </Button>
                    </li>
                  );
                })}
              </ol>
            </section>
          }
        />
      )}
    </Page>
  );
}

function SummaryTab({ documentId, kind, overview, changes }: { documentId: string; kind: Kind; overview: Overview | null; changes: (string | null)[] }) {
  const empty = !overview || (!overview.lead && overview.summary.length === 0);
  const changesNote =
    changes.length > 0 && (
      <p className="flex items-start gap-3 border-y border-hair py-3 text-[14.5px] text-ink-soft text-pretty">
        <FilePen className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
        <span>
          {changes.length === 1
            ? changes[0] ? `A change, “${changes[0]}”, applies to this document.` : "A change applies to this document."
            : `${changes.length} changes apply to this document.`}{" "}
          Where they disagree, the change wins.{" "}
          <Link href={`/documents/${documentId}?tab=versions`} className="relative text-ink underline decoration-edge underline-offset-4 hover:decoration-current pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3.5 pointer-coarse:after:content-['']">See {changes.length === 1 ? "it" : "them"}</Link>
        </span>
      </p>
    );
  if (empty)
    return (
      <>
        {changesNote}
        <EmptyState icon={BookOpen} title="Ready to ask">
          I couldn&apos;t write a summary for this one, but I read every page. Ask it anything.
        </EmptyState>
      </>
    );
  const ref = (passageId: string, quote: string): SourceRef => ({ passageId, quote });
  const list: SourceRef[] = [
    ...(overview.lead ? [ref(overview.lead.passageId, overview.lead.quote)] : []),
    ...overview.summary.map((s) => ref(s.passageId, s.quote)),
    ...overview.terms.filter((t) => t.passageId && t.quote).map((t) => ref(t.passageId!, t.quote!)),
  ];
  const chip = (passageId: string, quote: string | null, page: number | null, from?: string) => (
    <CitationChip refTo={{ passageId, quote: quote ?? undefined }} list={list} kind={kind} label={[from, page ? `Page ${page}` : from ? null : "See where"].filter(Boolean).join(" · ")} />
  );
  return (
    <div className="flex flex-col gap-8">
      {changesNote}
      {overview.lead && (
        <p className={cn(CARD, "p-5 text-[17px] leading-relaxed font-medium text-ink text-pretty md:text-lg")}>
          {overview.lead.text} {chip(overview.lead.passageId, overview.lead.quote, overview.lead.page, overview.lead.from)}
        </p>
      )}
      {overview.summary.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className={H2}>In short</h2>
          <p className="text-[16px] leading-[1.8] text-ink text-pretty md:text-[17px]">
            {overview.summary.map((s) => (
              <span key={s.passageId + s.quote}>{s.text} {chip(s.passageId, s.quote, s.page, s.from)} </span>
            ))}
          </p>
        </section>
      )}
      {overview.sections.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className={H2}>What&apos;s inside</h2>
          <ol className={cn(CARD, "flex flex-col divide-y divide-hair px-4")}>
            {overview.sections.map((s, i) => (
              <li key={s.passageId} className="flex min-h-13 items-center gap-3 py-2">
                <span className="w-6 shrink-0 text-[14px] font-medium text-ink-soft tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 text-[15px] text-ink text-pretty">{s.title}</span>
                {chip(s.passageId, null, s.page, s.from)}
              </li>
            ))}
          </ol>
        </section>
      )}
      {overview.terms.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className={H2}>Words worth knowing</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {overview.terms.map((t) => (
              <div key={t.term} className={cn(CARD, "flex flex-col gap-1.5 p-4")}>
                <p className="text-[15px] font-semibold text-ink">{t.term}</p>
                <p className="text-[14.5px] text-ink-soft text-pretty">{t.meaning}</p>
                {t.passageId && t.quote ? (
                  <div className="mt-1">{chip(t.passageId, t.quote, t.page, t.from)}</div>
                ) : (
                  <p className="mt-1 text-[13px] text-faint">A general meaning. This document doesn&apos;t define it.</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {overview.questions.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className={H2}>Questions you could ask</h2>
          <div className="flex flex-wrap gap-2">
            {overview.questions.map((q) => <QuestionButton key={q} question={q} scope={documentId} variant="chip" />)}
          </div>
        </section>
      )}
    </div>
  );
}
