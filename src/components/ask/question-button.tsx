"use client";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { KindTile } from "@/components/kind";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useAsk } from "./use-ask";

/** A suggested question: one tap asks it. A row fills under the pointer; a chip gives a little when pressed. */
export function QuestionButton({ question, scope, kind, sub, variant = "row" }: { question: string; scope: string | null; kind?: string; sub?: string; variant?: "row" | "chip" }) {
  const { ask, pending, pendingView } = useAsk();
  if (variant === "chip")
    return (
      <>{pendingView}<button type="button" disabled={pending} onClick={() => ask(question, scope)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hair bg-raised px-4 py-2 text-left text-[15px] text-ink transition-[background-color,transform] duration-[var(--c-press-ms)] ease-[var(--c-ease-out)] outline-none hover:bg-[linear-gradient(var(--c-fill),var(--c-fill)),linear-gradient(var(--c-raised),var(--c-raised))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue active:[transform:var(--c-press-transform)] disabled:opacity-60">
        {pending ? <Spinner className="size-4" /> : <MessageCircle className="size-4 shrink-0 text-ink-soft" strokeWidth={1.8} aria-hidden />}
        {question}
      </button></>
    );
  return (
    <>{pendingView}<button type="button" disabled={pending} onClick={() => ask(question, scope)} className={cn("flex min-h-14 w-full items-center gap-3 rounded-row px-3 py-2.5 text-left outline-none transition-colors duration-150 hover:bg-[var(--c-fill)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue active:bg-[var(--c-fill-2)] disabled:opacity-60")}>
      {kind ? <KindTile kind={kind} size="sm" /> : <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md bg-deep text-ink-soft"><MessageCircle className="size-4" strokeWidth={1.8} /></span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] font-medium text-ink text-pretty">{question}</span>
        {sub && <span className="truncate text-[13px] text-muted-foreground">About {sub}</span>}
      </span>
      {pending ? <Spinner className="size-4 text-muted-foreground" /> : <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden />}
    </button></>
  );
}
