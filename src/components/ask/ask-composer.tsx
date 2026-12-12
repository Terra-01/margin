"use client";
import { ArrowUp, ChevronDown, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { KindDot } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAsk } from "./use-ask";

export type ScopeDoc = { id: string; title: string; kind: string };

export function AskComposer({ docs, defaultScope = null, placeholder = "Ask anything about your documents", showScope = true, className }: { docs: ScopeDoc[]; defaultScope?: string | null; placeholder?: string; showScope?: boolean; className?: string }) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<string | null>(docs.some((d) => d.id === defaultScope) ? defaultScope : null);
  const { ask, pending, pendingView } = useAsk();
  const scoped = docs.find((d) => d.id === scope);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {pendingView}
      <form
        onSubmit={(e) => { e.preventDefault(); ask(q, scope); }}
        className="flex flex-col gap-1 rounded-3xl border bg-card p-2 shadow-sm transition-colors focus-within:border-foreground/40"
      >
        {showScope && docs.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" className="h-9 max-w-full self-start rounded-full bg-muted px-3 text-sm">
                {scoped && <KindDot kind={scoped.kind} />}
                <span className="truncate">{scoped ? scoped.title : "All documents"}</span>
                <ChevronDown className="size-4 opacity-60" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Search in</DropdownMenuLabel>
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
            disabled={pending}
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="icon-xl" aria-label="Ask" disabled={pending}>
            {pending ? <LoaderCircle className="animate-spin" /> : <ArrowUp />}
          </Button>
        </div>
      </form>
      <p aria-live="polite" className={cn("flex items-center gap-2 px-3 text-sm text-muted-foreground", !pending && "sr-only")}>
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {pending ? `Checking ${scoped ? scoped.title : "your documents"}…` : ""}
      </p>
    </div>
  );
}
