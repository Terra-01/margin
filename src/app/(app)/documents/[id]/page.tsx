import { ArrowLeft, BookOpen, Bookmark, ExternalLink, FileX, Layers, LoaderCircle, MessageCircle, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionButton } from "@/components/ask/question-button";
import { AddDocumentButton } from "@/components/documents/add-document-button";
import { DeleteButton } from "@/components/documents/delete-button";
import { DocumentMenu } from "@/components/documents/document-menu";
import { ProcessingCard } from "@/components/documents/processing-card";
import { ProcessingRefresher } from "@/components/documents/processing-refresher";
import { EmptyState } from "@/components/empty-state";
import { KIND_STYLE, KindTile } from "@/components/kind";
import { Page } from "@/components/page";
import { CitationChip } from "@/components/sources/citation-chip";
import type { SourceRef } from "@/components/sources/source-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { getDocument } from "@/lib/documents";
import { KIND_LABEL, type Kind } from "@/lib/domain/kinds";
import type { Overview } from "@/lib/processing/process";
import { cn } from "@/lib/utils";
import { activeAmendments, currentVersion, versionLabel } from "@/lib/versions";
import { pages } from "@/lib/ui/labels";

const TINT: Record<Kind, string> = {
  lease: "bg-kind-lease-tint", insurance: "bg-kind-insurance-tint", contract: "bg-kind-contract-tint", handbook: "bg-kind-handbook-tint", other: "bg-kind-other-tint",
};
const day = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export async function generateMetadata({ params }: PageProps<"/documents/[id]">) {
  const userId = await requireUserId();
  const doc = await getDocument(userId, (await params).id);
  return { title: doc?.title ?? "Document" };
}

export default async function DocumentPage({ params, searchParams }: PageProps<"/documents/[id]">) {
  const userId = await requireUserId();
  const doc = await getDocument(userId, (await params).id);
  if (!doc) notFound();
  const { tab } = (await searchParams) as { tab?: string };
  const kind = doc.kind as Kind;
  const cur = currentVersion(doc.versions);
  if (!cur) notFound();
  const shown = cur.status === "ready" ? cur : doc.versions.find((v) => v.role !== "amendment" && v.status === "ready" && v.active);
  const amendments = activeAmendments(doc.versions);
  const onVersions = tab === "versions";

  return (
    <Page>
      <Button variant="ghost" size="xl" className="-ml-4 self-start" asChild>
        <Link href="/documents"><ArrowLeft />Documents</Link>
      </Button>
      <header className="flex flex-col gap-4">
        <div className="flex items-start gap-4">
        <KindTile kind={kind} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{doc.title}</h1>
          <p className="text-sm text-muted-foreground">
            {[KIND_LABEL[kind], shown?.pageCount && pages(shown.pageCount), `updated ${day(doc.updatedAt)}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        </div>
        {shown && (
          <div className="flex items-center gap-2">
            <Button size="xl" className="flex-1 sm:flex-none" asChild><Link href={`/ask?scope=${doc.id}`}><MessageCircle />Ask about this</Link></Button>
            <DocumentMenu documentId={doc.id} title={doc.title} kind={kind} versionCount={doc.versions.length} />
          </div>
        )}
      </header>

      {!shown && cur.status === "processing" && <ProcessingCard stage={cur.stage} title={doc.title} />}
      {!shown && cur.status === "failed" && (
        <EmptyState
          icon={FileX}
          tone="warning"
          title="I couldn't read this one."
          actions={
            <>
              <AddDocumentButton target={{ documentId: doc.id, title: doc.title, kind }} label="Upload a different copy" />
              <DeleteButton documentId={doc.id} title={doc.title} versionCount={doc.versions.length} />
            </>
          }
        >
          {cur.error}
        </EmptyState>
      )}

      {shown && cur.id !== shown.id && (
        <div role="status" className={cn("flex items-start gap-3 rounded-2xl p-4", cur.status === "failed" ? "bg-warning-tint text-warning" : "bg-muted")}>
          {cur.status === "failed" ? <TriangleExclamationPoint className="mt-0.5 size-5 shrink-0" /> : <LoaderCircle className="mt-0.5 size-5 shrink-0 animate-spin" />}
          <p className="text-pretty">
            {cur.status === "failed" ? `The new version couldn't be read: ${cur.error} ` : "Reading the new version now. "}
            Answers still use {versionLabel(shown)}.
          </p>
          {cur.status === "processing" && <ProcessingRefresher />}
        </div>
      )}

      {shown && (
        <>
          <nav aria-label="Document sections" className="flex gap-6 border-b">
            {[{ href: `/documents/${doc.id}`, label: "Overview", on: !onVersions }, { href: `/documents/${doc.id}?tab=versions`, label: "Versions", on: onVersions, count: doc.versions.length }].map((t) => (
              <Link key={t.label} href={t.href} aria-current={t.on ? "page" : undefined} className={cn("-mb-px flex h-12 items-center gap-2 border-b-2 border-transparent font-medium text-muted-foreground hover:text-foreground", t.on && "border-foreground text-foreground")}>
                {t.label}
                {t.count != null && <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{t.count}</span>}
              </Link>
            ))}
          </nav>
          {!onVersions ? (
            <OverviewTab documentId={doc.id} kind={kind} overview={shown.overview as Overview | null} amendments={amendments.map((a) => versionLabel(a))} />
          ) : (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-4 sm:p-5">
                <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-0.5">
                  <p className="font-medium">Got a newer copy?</p>
                  <p className="text-sm text-muted-foreground">Answers always use the current version, plus any amendments.</p>
                </div>
                <AddDocumentButton target={{ documentId: doc.id, title: doc.title, kind }} />
              </div>
              <ol className="flex flex-col">
                {doc.versions.map((v, i) => {
                  const isCurrent = v.id === shown.id;
                  const state =
                    v.status === "processing" ? { t: "Reading", cls: "bg-muted text-muted-foreground" }
                    : v.status === "failed" ? { t: "Couldn't read", cls: "bg-warning-tint text-warning" }
                    : v.role === "amendment" ? (v.active ? { t: "Amendment", cls: "border bg-background text-foreground" } : { t: "Past", cls: "bg-muted text-muted-foreground" })
                    : isCurrent ? { t: "Current", cls: "bg-success-tint text-success" } : { t: "Past", cls: "bg-muted text-muted-foreground" };
                  return (
                    <li key={v.id} className="flex gap-4">
                      <div className="flex w-4 shrink-0 flex-col items-center">
                        <span className={cn("mt-1.5 size-3.5 rounded-full", isCurrent ? "bg-foreground" : v.role === "amendment" && v.active ? "border-2 border-foreground bg-background" : "border-2 border-muted-foreground/50")} />
                        {i < doc.versions.length - 1 && <span className="w-0.5 flex-1 bg-border" />}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1 pb-7">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{versionLabel(v)}</span>
                          <Badge className={cn("h-6 rounded-full px-2.5", state.cls)}>{state.t}</Badge>
                        </div>
                        <p className="text-sm break-words text-muted-foreground">
                          Added {day(v.createdAt)}{v.pageCount ? ` · ${pages(v.pageCount)}` : ""} · {v.fileName}
                        </p>
                        {v.role === "amendment" && v.active && <p className="text-sm text-muted-foreground">Wins over the main document where they disagree.</p>}
                        {!v.active && v.status === "ready" && <p className="text-sm text-muted-foreground">Hidden from normal answers.</p>}
                        {v.status === "failed" && (
                          <div className="mt-1 flex flex-col gap-2">
                            <p className="text-sm text-muted-foreground text-pretty">{v.error}</p>
                            <div><AddDocumentButton target={{ documentId: doc.id, title: doc.title, kind, role: v.role === "amendment" ? "amendment" : "replacement" }} label="Upload a different copy" variant="outline" /></div>
                          </div>
                        )}
                        <Button variant="link" className="h-9 self-start px-0" asChild>
                          <a href={`/api/versions/${v.id}/file`} target="_blank" rel="noopener"><ExternalLink />Open file</a>
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </>
      )}
    </Page>
  );
}


function OverviewTab({ documentId, kind, overview, amendments }: { documentId: string; kind: Kind; overview: Overview | null; amendments: string[] }) {
  if (!overview || (!overview.lead && overview.summary.length === 0))
    return (
      <EmptyState icon={BookOpen} title="This document is ready to ask about.">
        I couldn&apos;t write a short overview for it, but every page has been read. Ask it anything.
      </EmptyState>
    );
  const ref = (passageId: string, quote: string): SourceRef => ({ passageId, quote });
  const list: SourceRef[] = [
    ...(overview.lead ? [ref(overview.lead.passageId, overview.lead.quote)] : []),
    ...overview.summary.map((s) => ref(s.passageId, s.quote)),
    ...overview.terms.filter((t) => t.passageId && t.quote).map((t) => ref(t.passageId!, t.quote!)),
  ];
  const chip = (passageId: string, quote: string | null, page: number | null, from?: string) => (
    <CitationChip refTo={{ passageId, quote: quote ?? undefined }} list={list} kind={kind} label={[from, page ? `p.${page}` : from ? null : "See passage"].filter(Boolean).join(" · ")} />
  );
  return (
    <div className="flex flex-col gap-8">
      {amendments.length > 0 && (
        <Link href={`/documents/${documentId}?tab=versions`} className="flex items-start gap-3 rounded-2xl border p-4 hover:bg-muted">
          <Layers className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span className="text-pretty">
            {amendments.length === 1 ? `An amendment applies on top of this document: ${amendments[0]}.` : `${amendments.length} amendments apply on top of this document.`} Where they disagree, the amendment wins.
          </span>
        </Link>
      )}
      {overview.lead && (
        <div className={cn("flex items-start gap-3.5 rounded-2xl p-5", TINT[kind])}>
          <Bookmark className={cn("mt-1 size-5 shrink-0", KIND_STYLE[kind].tile.split(" ")[1])} aria-hidden />
          <p className="text-lg leading-relaxed font-medium text-pretty">
            {overview.lead.text} {chip(overview.lead.passageId, overview.lead.quote, overview.lead.page, overview.lead.from)}
          </p>
        </div>
      )}
      {overview.summary.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">In short</h2>
          <p className="text-lg leading-[1.8] text-pretty">
            {overview.summary.map((s) => (
              <span key={s.passageId + s.quote}>{s.text} {chip(s.passageId, s.quote, s.page, s.from)} </span>
            ))}
          </p>
        </section>
      )}
      {overview.sections.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">What&apos;s inside</h2>
          <ol className="flex flex-col divide-y rounded-2xl border bg-card px-4">
            {overview.sections.map((s, i) => (
              <li key={s.passageId} className="flex min-h-13 items-center gap-3 py-2">
                <span className="w-6 shrink-0 font-semibold text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1 text-pretty">{s.title}</span>
                {chip(s.passageId, null, s.page, s.from)}
              </li>
            ))}
          </ol>
        </section>
      )}
      {overview.terms.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Words worth knowing</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {overview.terms.map((t) => (
              <div key={t.term} className={cn("flex flex-col gap-2 rounded-2xl p-4", t.passageId ? "border bg-card" : "bg-explain-tint")}>
                <p className="font-semibold">{t.term}</p>
                <p className="text-[0.95rem] text-pretty">{t.meaning}</p>
                {t.passageId && t.quote ? <div>{chip(t.passageId, t.quote, t.page, t.from)}</div> : <p className="text-sm font-medium text-explain">General explanation · not defined in this document</p>}
              </div>
            ))}
          </div>
        </section>
      )}
      {overview.questions.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Ask it</h2>
          <div className="flex flex-wrap gap-2">
            {overview.questions.map((q) => <QuestionButton key={q} question={q} scope={documentId} variant="chip" />)}
          </div>
        </section>
      )}
    </div>
  );
}
