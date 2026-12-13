"use client";
import { Check, FileSearch } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** The named steps of reading a file, in the order processVersion moves `stage` through them. */
const STEPS = ["Opening your file", "Reading every page", "Noting where each part is", "Writing your summary"];

/** Shown while a file is being read. Refreshes itself until the document is ready. */
export function ProcessingCard({ stage, title }: { stage: number; title: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 1500);
    return () => clearInterval(t);
  }, [router]);
  return (
    <section aria-labelledby="reading-title" className="flex flex-col gap-5 rounded-card bg-panel p-5 ring-1 ring-hair md:p-6">
      <div className="flex items-start gap-3.5">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-deep text-ink-soft">
          <FileSearch className="size-5" strokeWidth={1.8} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id="reading-title" className="text-[17px] font-medium text-ink text-pretty">Reading “{title}”…</h2>
          <p className="text-[14.5px] text-ink-soft">About a minute. You can leave. I&apos;ll keep reading.</p>
        </div>
      </div>
      <ol aria-live="polite" className="flex flex-col gap-3">
        {STEPS.map((label, i) => {
          const done = stage > i;
          const active = stage === i;
          return (
            <li key={label} className={cn("flex items-center gap-3 text-[15px]", done ? "text-ink-soft" : active ? "font-medium text-ink" : "text-faint")}>
              <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full", done ? "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]" : active ? "bg-raised text-ink ring-1 ring-edge" : "bg-deep")}>
                {done ? <Check className="size-3.5" strokeWidth={2.2} /> : active ? <Spinner className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}
              </span>
              {label}
              <span className="sr-only">{done ? ", done" : active ? ", working on it" : ""}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
