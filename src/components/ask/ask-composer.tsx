"use client";
import { ArrowUp, ChevronDown } from "lucide-react";
import { useState } from "react";
import { KindDot } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAsk } from "./use-ask";

export type ScopeDoc = { id: string; title: string; kind: string };

/** Calwyn's box: one white field with its send button inside, and under it what asking costs (or why it can't, today). */
export function AskComposer({
  docs, defaultScope = null, placeholder = "Ask about your documents", showScope = true, cost, className,
}: {
  docs: ScopeDoc[];
  defaultScope?: string | null;
  placeholder?: string;
  showScope?: boolean;
  /** Said under the box before sending: "Uses 1 of your 50 questions today", or the limit when it is used up. */
  cost?: { text: string; usedUp?: boolean };
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<string | null>(docs.some((d) => d.id === defaultScope) ? defaultScope : null);
  const { ask, pending, pendingView } = useAsk();
  const scoped = docs.find((d) => d.id === scope);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {pendingView}
      <form
        onSubmit={(e) => { e.preventDefault(); ask(q, scope); }}
        className="flex flex-col gap-1 rounded-[20px] border border-hair bg-raised p-1.5 pl-2 shadow-[var(--sh-md)] transition-[border-color,box-shadow] duration-150 has-[input:focus]:border-ink has-[input:focus]:shadow-[inset_0_0_0_0.5px_var(--c-ink),var(--sh-md)] motion-reduce:transition-none"
      >
        {showScope && docs.length > 1 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="secondary" size="sm" className="mt-1 ml-1 max-w-[calc(100%-0.5rem)] self-start rounded-full px-3">
                {scoped && <KindDot kind={scoped.kind} />}
                <span className="truncate">{scoped ? `Ask about ${scoped.title}` : "Ask about all documents"}</span>
                <ChevronDown className="opacity-60" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Ask about</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={scope ?? "all"} onValueChange={(v) => setScope(v === "all" ? null : v)}>
                <DropdownMenuRadioItem value="all" className="h-10">All documents</DropdownMenuRadioItem>
                {docs.map((d) => (
                  <DropdownMenuRadioItem key={d.id} value={d.id} className="h-10 gap-2">
                    <KindDot kind={d.kind} /><span className="truncate">{d.title}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="question" className="sr-only">Your question</label>
          <input
            id="question"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            maxLength={500}
            readOnly={pending}
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent px-2 text-[17px] text-ink outline-none placeholder:text-[color:var(--c-ph)] md:text-[15px]"
          />
          <Button type="submit" variant="ink" size="icon" aria-label="Ask" pending={pending} pendingLabel="Asking" className="size-11 shrink-0 rounded-full md:size-10">
            <ArrowUp className="size-5" strokeWidth={2} aria-hidden />
          </Button>
        </div>
      </form>
      {cost && (
        <p className={cn("px-3 text-[13.5px] leading-snug text-pretty", cost.usedUp ? "text-[color:var(--c-amber-ink)]" : "text-muted-foreground")}>
          {cost.text}
        </p>
      )}
    </div>
  );
}
