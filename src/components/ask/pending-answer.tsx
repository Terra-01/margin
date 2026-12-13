"use client";
import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Page } from "@/components/page";
import { cn } from "@/lib/utils";

// The real steps an answer goes through, revealed on a timer: answers take about 5–15 seconds.
const STEPS = [
  { at: 0, text: "Searching your documents" },
  { at: 2500, text: "Reading the passages that match" },
  { at: 6000, text: "Checking every quote word for word" },
];

/** Shown the moment a question is asked, until its answer page opens. Covers the content area, not the navigation. */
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
        <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-muted px-4 py-3 text-pretty">{question}</p>
        <ol aria-live="polite" className="flex flex-col gap-3">
          {STEPS.slice(0, current + 1).map((s, i) => (
            <li key={s.text} className={cn("flex items-center gap-3", i < current ? "text-muted-foreground" : "font-medium")}>
              {i < current ? <Check className="size-4 shrink-0" aria-hidden /> : <LoaderCircle className="size-4 shrink-0 animate-spin" aria-hidden />}
              {s.text}{i === current && "…"}
            </li>
          ))}
        </ol>
        {elapsed > 15000 && <p className="text-sm text-muted-foreground">Long documents take a little longer. Still working.</p>}
      </Page>
    </div>
  );
}
