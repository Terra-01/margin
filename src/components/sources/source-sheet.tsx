"use client";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Copy, ExternalLink, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { KIND_NOUN } from "@/components/documents/words";
import { KindTile } from "@/components/kind";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Kind } from "@/lib/domain/kinds";
import { changeLabel, changeNote, chipLabel, theChange, unnamedChange } from "@/lib/ui/labels";
import { cn } from "@/lib/utils";
import { copyWithReceipt } from "./copy";
import { Highlighted } from "./highlight";
import type { SourceRef } from "./source-context";

/** A change in use on top of the copy a part comes from, with its first part (null if it has none). */
type Change = { versionId: string; label: string; firstPartId: string | null };
type Passage = {
  id: string; page: number | null; pageCount: number | null; heading: string | null;
  document: { id: string; title: string; kind: string };
  version: { id: string; label: string; role: string; active: boolean; isCurrent: boolean; name: string | null };
  blocks: { id: string; text: string; heading: string | null; isTarget: boolean }[];
  changes: Change[];
};
type Explanation = { headline: string; body: string };

function usePassage(id: string | undefined) {
  const [data, setData] = useState<{ id: string; passage?: Passage; error?: string } | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    fetch(`/api/passages/${id}`)
      .then(async (r) => (r.ok ? { id, passage: (await r.json()) as Passage } : { id, error: ((await r.json()) as { error: string }).error }))
      .catch(() => ({ id, error: "I couldn't open this page. Check your connection and try again." }))
      .then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [id]);
  return data && data.id === id ? data : null;
}

/** Where the page is, in plain words: "Page 4 of 12", or its heading when it has no pages. */
const where = (p: Passage) => (p.page ? `Page ${p.page}${p.pageCount ? ` of ${p.pageCount}` : ""}` : (p.heading ?? "From the document"));
const isChange = (p: Passage) => p.version.role === "amendment";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** A part from a change is named by the change ("The change “Notice period”"), never as the document's own page. */
const title = (p: Passage) => (isChange(p) ? cap(theChange(p.version.name)) : p.document.title);
/** The same, saying what the change changes: "The change “Notice period” to Shop lease". */
const from = (p: Passage) => (isChange(p) ? `${title(p)} to ${p.document.title}` : p.document.title);
/** Which copy it is from, said only when it isn't the main, newest one. */
const copyNote = (p: Passage) => (isChange(p) ? `A change to ${p.document.title}` : !p.version.isCurrent ? "An older copy" : null);
const quoted = (p: Passage, quote?: string) => quote ?? p.blocks.find((b) => b.isTarget)?.text ?? "";

function PageCard({ passage, quote }: { passage: Passage; quote?: string }) {
  return (
    <article className="rounded-card border border-hair bg-raised p-5 text-[16px] leading-[1.7] text-ink sm:p-7">
      <p className="mb-3 flex justify-between gap-3 text-[12.5px] text-muted-foreground">
        <span className="truncate">{from(passage)}</span>
        {passage.page && <span className="shrink-0 tabular-nums">Page {passage.page}</span>}
      </p>
      <div className="flex flex-col gap-3">
        {passage.blocks.map((b, i) => (
          <div key={b.id} className="flex flex-col gap-2">
            {b.heading && b.heading !== passage.blocks[i - 1]?.heading && <h3 className="font-semibold">{b.heading}</h3>}
            <p className={cn(!b.isTarget && "text-muted-foreground")}>{b.isTarget ? <Highlighted text={b.text} quote={quote} /> : b.text}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

/** The start of a change, opened from the note on the page it changes. Nothing is marked: no answer quoted it. */
function ChangePage({ change, onBack }: { change: Change; onBack: () => void }) {
  const data = usePassage(change.firstPartId ?? undefined);
  return (
    <div className="flex flex-col gap-4">
      <Button variant="ghost" size="xl" className="-ml-3 self-start" onClick={onBack}>
        <ArrowLeft />Back to the page
      </Button>
      <p className="text-[13.5px] leading-snug text-ink-soft">{unnamedChange(change.label) ? "The change, from its first page." : `The change “${change.label}”, from its first page.`}</p>
      {!data && <p className="flex items-center gap-2 text-[14px] text-muted-foreground"><Spinner className="size-4" />Opening the page…</p>}
      {data?.error && <p className="text-[14px] text-muted-foreground">{data.error}</p>}
      {data?.passage && <PageCard passage={data.passage} />}
      <Button variant="outline" size="xl" asChild>
        <a href={`/api/versions/${change.versionId}/file`} target="_blank" rel="noopener">
          <ExternalLink />Open the change&apos;s file
        </a>
      </Button>
    </div>
  );
}

function SinglePassage({ refTo, index, total, onIndex }: { refTo: SourceRef; index: number; total: number; onIndex: (i: number) => void }) {
  const data = usePassage(refTo.passageId);
  const [explain, setExplain] = useState<{ loading: boolean; data?: Explanation } | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const p = data?.passage;
  const note = p && copyNote(p);

  async function runExplain() {
    setExplain({ loading: true });
    try {
      const r = await fetch("/api/explain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ passageId: refTo.passageId, quote: refTo.quote }) });
      if (r.ok) return setExplain({ loading: false, data: (await r.json()) as Explanation });
      const { error } = (await r.json().catch(() => ({}))) as { error?: string };
      toast.error(r.status === 400 && error ? error : "I couldn't explain this just now. The page is still here; try again in a moment.");
    } catch {
      toast.error("I couldn't reach Margin. Check your connection and try again.");
    }
    setExplain(null);
  }

  return (
    <>
      <SheetHeader className="gap-1 border-b border-hair pr-14">
        <div className="flex items-center gap-3">
          {p ? <KindTile kind={p.document.kind} size="sm" /> : <span className="size-8 rounded-md bg-deep" />}
          <div className="min-w-0">
            <SheetTitle className="line-clamp-2 text-[16px] leading-tight font-medium">{p ? title(p) : "Opening the page…"}</SheetTitle>
            <SheetDescription className="text-[13.5px]">{p ? [where(p), note].filter(Boolean).join(" · ") : " "}</SheetDescription>
          </div>
        </div>
        {p && !isChange(p) && !p.version.isCurrent && <Badge variant="outline" className="mt-2 w-fit">An older copy: I don&apos;t use it for new answers</Badge>}
      </SheetHeader>

      {total > 1 && (
        <nav aria-label="The sources of this answer" className="flex items-center justify-between gap-2 border-b border-hair px-3 py-2">
          <Button variant="ghost" size="xl" aria-label="Previous part" disabled={index === 0} onClick={() => onIndex(index - 1)}>
            <ChevronLeft />Previous
          </Button>
          <span aria-live="polite" className="text-[14px] font-medium text-ink tabular-nums">Part {index + 1} of {total}</span>
          <Button variant="ghost" size="xl" aria-label="Next part" disabled={index === total - 1} onClick={() => onIndex(index + 1)}>
            Next<ChevronRight />
          </Button>
        </nav>
      )}

      <div className="flex-1 overflow-y-auto bg-background px-4 py-5">
        {!data && <p className="flex items-center gap-2 text-[14px] text-muted-foreground"><Spinner className="size-4" />Opening the page…</p>}
        {data?.error && <p className="text-[14px] text-muted-foreground">{data.error}</p>}
        {p && change && <ChangePage change={change} onBack={() => setChange(null)} />}
        {p && !change && !explain?.data && (
          <div className="flex flex-col gap-4">
            {refTo.quote && <p className="text-[13.5px] leading-snug text-ink-soft">The words the answer came from are marked in yellow.</p>}
            {p.changes.length > 0 && (
              <section aria-label="This document has a change" className="flex flex-col gap-3 rounded-card border border-hair bg-panel p-4">
                <p className="flex items-start gap-2.5 text-[15px] leading-snug font-medium text-ink text-pretty">
                  <Layers className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
                  {changeNote(`This ${KIND_NOUN[p.document.kind as Kind] ?? "document"}`, p.changes.map((c) => c.label))}
                </p>
                <div className="flex flex-wrap gap-2">
                  {p.changes.map((c) =>
                    c.firstPartId ? (
                      <Button key={c.versionId} variant="outline" size="xl" onClick={() => setChange(c)}>
                        {p.changes.length > 1 && !unnamedChange(c.label) ? `Open “${c.label}”` : "Open the change"}
                      </Button>
                    ) : (
                      <Button key={c.versionId} variant="outline" size="xl" asChild>
                        <a href={`/api/versions/${c.versionId}/file`} target="_blank" rel="noopener"><ExternalLink />Open the change</a>
                      </Button>
                    ),
                  )}
                </div>
              </section>
            )}
            <PageCard passage={p} quote={refTo.quote} />
            <div className="grid grid-cols-2 gap-2 [&>*]:min-w-0">
              <Button variant="outline" size="xl" className="col-span-2" onClick={runExplain} pending={explain?.loading} pendingLabel="Explaining…">
                <BookOpen />Explain in plain words
              </Button>
              <Button variant="outline" size="xl" onClick={() => copyWithReceipt(`“${quoted(p, refTo.quote)}” (${from(p)}, ${where(p)})`, "Copied, with its source.")}>
                <Copy />Copy
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href={`/api/versions/${p.version.id}/file`} target="_blank" rel="noopener">
                  <ExternalLink />Open file
                </a>
              </Button>
            </div>
          </div>
        )}
        {p && !change && explain?.data && (
          <div className="flex flex-col gap-4">
            <Button variant="ghost" size="xl" className="-ml-3 self-start" onClick={() => setExplain(null)}>
              <ArrowLeft />Back to the page
            </Button>
            <blockquote className="rounded-card border border-hair bg-raised p-4 text-[16px] leading-relaxed text-ink">
              <mark className="quote">{quoted(p, refTo.quote)}</mark>
              <span className="mt-2 block text-[12.5px] text-muted-foreground">{from(p)} · {where(p)}</span>
            </blockquote>
            <section className="flex flex-col gap-2 rounded-card border border-hair bg-panel p-5">
              <p className="flex items-center gap-2 text-[12.5px] font-medium text-muted-foreground">
                <BookOpen className="size-4" strokeWidth={1.8} aria-hidden />General explanation · not from your documents
              </p>
              <p className="text-[18px] leading-snug font-medium text-ink">{explain.data.headline}</p>
              <p className="text-[15px] leading-relaxed text-ink">{explain.data.body}</p>
              <p className="text-[13.5px] text-ink-soft">This says what the words usually mean, not how your document applies to you. For that, ask a question.</p>
            </section>
          </div>
        )}
      </div>
    </>
  );
}

function ComparePane({ refTo, tag }: { refTo: SourceRef; tag: { label: string; tone: "applies" | "replaced" } }) {
  const data = usePassage(refTo.passageId);
  const p = data?.passage;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[15px] font-medium text-ink">{p ? (isChange(p) ? cap(changeLabel(p.version.name, p.document.title, p.page, null, true)) : chipLabel(p.document.title, p.page)) : "Opening the page…"}</span>
        <Badge className={tag.tone === "applies" ? "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]" : "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]"}>{tag.label}</Badge>
      </div>
      {data?.error && <p className="text-[14px] text-muted-foreground">{data.error}</p>}
      {p && <PageCard passage={p} quote={refTo.quote} />}
    </div>
  );
}

export type SheetState = { mode: "page"; list: SourceRef[]; index: number } | { mode: "compare"; pair: [SourceRef, SourceRef] } | null;

export function SourceSheet({
  state, onIndex, onClose,
}: { state: SheetState; onIndex: (i: number) => void; onClose: () => void }) {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const compare = state?.mode === "compare";
  return (
    <Sheet open={!!state} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side={desktop ? "right" : "bottom"}
        className={cn("gap-0 p-0", desktop ? (compare ? "w-full sm:max-w-4xl" : "w-full sm:max-w-xl") : "h-[92dvh]")}
      >
        {state?.mode === "page" && <SinglePassage key={state.list[state.index].passageId} refTo={state.list[state.index]} index={state.index} total={state.list.length} onIndex={onIndex} />}
        {state?.mode === "compare" && (
          <>
            <SheetHeader className="border-b border-hair pr-14">
              <SheetTitle>Side by side</SheetTitle>
              <SheetDescription>Where these two disagree, the newer one wins.</SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 gap-5 overflow-y-auto bg-background p-4 md:grid-cols-2">
              <ComparePane refTo={state.pair[0]} tag={{ label: "This one counts", tone: "applies" }} />
              <ComparePane refTo={state.pair[1]} tag={{ label: "This one gives way", tone: "replaced" }} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
