"use client";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Copy, ExternalLink, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { KindTile } from "@/components/kind";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { Highlighted } from "./highlight";
import type { SourceRef } from "./source-context";

type Passage = {
  id: string; page: number | null; pageCount: number | null; heading: string | null;
  document: { id: string; title: string; kind: string };
  version: { id: string; label: string; role: string; active: boolean; isCurrent: boolean };
  blocks: { id: string; text: string; heading: string | null; isTarget: boolean }[];
};
type Explanation = { headline: string; body: string };

function usePassage(id: string | undefined) {
  const [data, setData] = useState<{ id: string; passage?: Passage; error?: string } | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    fetch(`/api/passages/${id}`)
      .then(async (r) => (r.ok ? { id, passage: (await r.json()) as Passage } : { id, error: ((await r.json()) as { error: string }).error }))
      .catch(() => ({ id, error: "Couldn't load this passage. Check your connection and try again." }))
      .then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [id]);
  return data && data.id === id ? data : null;
}

const where = (p: Passage) => [p.page ? `Page ${p.page}${p.pageCount ? ` of ${p.pageCount}` : ""}` : p.heading, p.version.label].filter(Boolean).join(" · ");

function PageCard({ passage, quote }: { passage: Passage; quote?: string }) {
  return (
    <article className="rounded-xl border bg-card p-5 font-serif text-[1.02rem] leading-relaxed shadow-sm sm:p-7" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <p className="mb-3 flex justify-between gap-3 font-sans text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <span className="truncate">{passage.document.title}</span>
        {passage.page && <span className="shrink-0">Page {passage.page}</span>}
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

function SinglePassage({ refTo, index, total, onIndex }: { refTo: SourceRef; index: number; total: number; onIndex: (i: number) => void }) {
  const data = usePassage(refTo.passageId);
  const [explain, setExplain] = useState<{ loading: boolean; data?: Explanation } | null>(null);
  const p = data?.passage;

  async function runExplain() {
    setExplain({ loading: true });
    const r = await fetch("/api/explain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ passageId: refTo.passageId, quote: refTo.quote }) });
    if (!r.ok) {
      setExplain(null);
      const { error } = (await r.json().catch(() => ({}))) as { error?: string };
      toast.error(r.status === 400 && error ? error : "Couldn't explain this right now. Please try again.");
      return;
    }
    setExplain({ loading: false, data: (await r.json()) as Explanation });
  }

  return (
    <>
      <SheetHeader className="gap-1 border-b pr-14">
        <div className="flex items-center gap-3">
          {p ? <KindTile kind={p.document.kind} size="sm" /> : <span className="size-8 rounded-lg bg-muted" />}
          <div className="min-w-0">
            <SheetTitle className="text-base leading-tight">{p?.document.title ?? "Loading source…"}</SheetTitle>
            <SheetDescription>{p ? where(p) : " "}</SheetDescription>
          </div>
        </div>
        {p && !p.version.isCurrent && <Badge variant="outline" className="mt-2 w-fit">Older version: not used in normal answers</Badge>}
      </SheetHeader>

      {total > 1 && (
        <div className="flex items-center justify-between gap-2 border-b px-4 py-2">
          <Button variant="outline" size="icon-xl" aria-label="Previous passage" disabled={index === 0} onClick={() => onIndex(index - 1)}>
            <ChevronLeft />
          </Button>
          <span className="text-sm font-semibold">Passage {index + 1} of {total}</span>
          <Button variant="outline" size="icon-xl" aria-label="Next passage" disabled={index === total - 1} onClick={() => onIndex(index + 1)}>
            <ChevronRight />
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto bg-muted/40 px-4 py-5">
        {!data && <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Opening the page…</p>}
        {data?.error && <p className="text-sm text-muted-foreground">{data.error}</p>}
        {p && !explain?.data && (
          <div className="flex flex-col gap-4">
            <PageCard passage={p} quote={refTo.quote} />
            <div className="grid grid-cols-3 gap-2 [&>*]:min-w-0 [&>*]:px-2">
              <Button variant="outline" size="xl" onClick={runExplain} disabled={explain?.loading}>
                {explain?.loading ? <LoaderCircle className="animate-spin" /> : <BookOpen />}Explain this
              </Button>
              <Button
                variant="outline"
                size="xl"
                onClick={() => navigator.clipboard.writeText(`“${refTo.quote ?? p.blocks.find((b) => b.isTarget)?.text}” — ${p.document.title}, ${where(p)}`).then(() => toast.success("Copied, with its source."))}
              >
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
        {p && explain?.data && (
          <div className="flex flex-col gap-4">
            <Button variant="ghost" size="xl" className="-ml-4 self-start" onClick={() => setExplain(null)}>
              <ArrowLeft />Back to the page
            </Button>
            <blockquote className="rounded-xl border bg-card p-4 text-[1rem] leading-relaxed" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
              <mark className="quote">{refTo.quote ?? p.blocks.find((b) => b.isTarget)?.text}</mark>
              <span className="mt-2 block font-sans text-xs text-muted-foreground">{p.document.title} · {where(p)}</span>
            </blockquote>
            <section className="flex flex-col gap-2 rounded-xl bg-explain-tint p-5">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-explain uppercase">
                <BookOpen className="size-4" aria-hidden />General explanation · not from your documents
              </p>
              <p className="text-lg font-semibold leading-snug">{explain.data.headline}</p>
              <p className="text-[0.95rem]">{explain.data.body}</p>
              <p className="text-sm text-explain">This explains what the words usually mean, not how your document applies to you. For that, ask a question.</p>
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
        <span className="font-semibold">{p ? `${p.document.title}${p.page ? ` · p.${p.page}` : ""}` : "Loading…"}</span>
        <Badge className={tag.tone === "applies" ? "bg-success-tint text-success" : "bg-muted text-muted-foreground"}>{tag.label}</Badge>
      </div>
      {data?.error && <p className="text-sm text-muted-foreground">{data.error}</p>}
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
        className={cn("gap-0 p-0", desktop ? (compare ? "w-full sm:max-w-4xl" : "w-full sm:max-w-xl") : "h-[92dvh] rounded-t-3xl")}
      >
        {state?.mode === "page" && <SinglePassage key={state.list[state.index].passageId} refTo={state.list[state.index]} index={state.index} total={state.list.length} onIndex={onIndex} />}
        {state?.mode === "compare" && (
          <>
            <SheetHeader className="border-b pr-14">
              <SheetTitle>Side by side</SheetTitle>
              <SheetDescription>The newer amendment applies where the two disagree.</SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 gap-5 overflow-y-auto bg-muted/40 p-4 md:grid-cols-2">
              <ComparePane refTo={state.pair[0]} tag={{ label: "Newer · applies", tone: "applies" }} />
              <ComparePane refTo={state.pair[1]} tag={{ label: "Replaced where they disagree", tone: "replaced" }} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
