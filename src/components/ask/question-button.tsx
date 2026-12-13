"use client";
import { ChevronRight, LoaderCircle, MessageCircle } from "lucide-react";
import { KindTile } from "@/components/kind";
import { cn } from "@/lib/utils";
import { useAsk } from "./use-ask";

/** A suggested question: one tap asks it. */
export function QuestionButton({ question, scope, kind, sub, variant = "row" }: { question: string; scope: string | null; kind?: string; sub?: string; variant?: "row" | "chip" }) {
  const { ask, pending, pendingView } = useAsk();
  if (variant === "chip")
    return (
      <>{pendingView}<button type="button" disabled={pending} onClick={() => ask(question, scope)} className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-background px-4 py-2 text-left text-[0.95rem] transition-[background-color,transform] hover:bg-muted active:scale-[0.98] disabled:opacity-60">
        {pending ? <LoaderCircle className="size-4 shrink-0 animate-spin" /> : <MessageCircle className="size-4 shrink-0" aria-hidden />}
        {question}
      </button></>
    );
  return (
    <>{pendingView}<button type="button" disabled={pending} onClick={() => ask(question, scope)} className={cn("flex min-h-16 w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-[background-color,transform] hover:bg-muted active:scale-[0.99] disabled:opacity-60")}>
      {kind ? <KindTile kind={kind} /> : <span className="grid size-11 place-items-center rounded-xl bg-muted"><MessageCircle className="size-5" /></span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium text-pretty">{question}</span>
        {sub && <span className="line-clamp-2 text-sm text-muted-foreground">{sub}</span>}
      </span>
      {pending ? <LoaderCircle className="size-5 shrink-0 animate-spin text-muted-foreground" /> : <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />}
    </button></>
  );
}
