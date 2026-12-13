"use client";
import { ArrowLeft, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The real steps an answer goes through, shown all at once and ticked on a timer: answers take about 5 to 15 seconds.
const STEPS = [
  { at: 0, text: "Looking through your documents" },
  { at: 2500, text: "Reading the pages that match" },
  { at: 6000, text: "Checking every quote word for word" },
];

/** Shown the moment a question is asked, until its answer page opens. Covers the content area, not the navigation,
 *  in the answer page's own frame (the rail, the back button's room, "You asked"), so the question doesn't move. */
export function PendingAnswer({ question }: { question: string }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => setElapsed(Date.now() - start), 500);
    return () => clearInterval(t);
  }, []);
  const current = STEPS.filter((s) => elapsed >= s.at).length - 1;
  return (
    <div className="fixed inset-x-0 top-14 bottom-(--bottom-nav-h) z-20 overflow-y-auto bg-background md:top-0 md:bottom-0 md:left-(--sidebar-w)">
      <Page>
        <Button variant="ghost" size="xl" className="invisible -ml-3 self-start" tabIndex={-1} aria-hidden>
          <ArrowLeft />New question
        </Button>
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] text-muted-foreground">You asked</p>
          <p className="font-display text-[26px] leading-[1.2] font-light tracking-[-0.03em] text-balance text-ink md:text-[30px]">{question}</p>
        </div>
        <section aria-label="What I'm doing" className="rounded-card border border-hair bg-panel p-5 md:p-6">
          <ol className="flex flex-col gap-4">
            {STEPS.map((s, i) => {
              const state = i < current ? "done" : i === current ? "now" : "next";
              return (
                <li key={s.text} aria-current={state === "now" ? "step" : undefined} className="flex items-center gap-3.5">
                  <span
                    aria-hidden
                    className={cn(
                      "relative grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ease-[var(--c-ease-out)]",
                      state === "done" && "bg-ink text-[color:var(--c-on-ink)]",
                      state === "now" && "border-[1.5px] border-ink",
                      state === "next" && "border-[1.5px] border-edge",
                    )}
                  >
                    {state === "done" && <Check className="size-3.5" strokeWidth={2.4} />}
                    {state === "now" && <span className="size-2 rounded-full bg-ink animate-pulse motion-reduce:animate-none" />}
                  </span>
                  <span className={cn("text-[16px] transition-colors duration-300", state === "now" ? "font-medium text-ink" : state === "done" ? "text-ink-soft" : "text-muted-foreground")}>
                    {s.text}
                    <span className="sr-only">{state === "done" ? ", done" : state === "now" ? ", now" : ", next"}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
        <p aria-live="polite" className="px-1 text-[14px] text-muted-foreground">
          {elapsed > 15000 ? "Long documents take a little longer. I'm still working." : "This usually takes about 10 seconds."}
        </p>
      </Page>
    </div>
  );
}
