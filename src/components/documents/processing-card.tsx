"use client";
import { Check, FileSearch, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

const STAGES = ["Opening your file", "Reading every page", "Finding sections and passages", "Writing your overview"];

/** Shown while a file is being read. Refreshes itself until the document is ready. */
export function ProcessingCard({ stage, title }: { stage: number; title: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 1500);
    return () => clearInterval(t);
  }, [router]);
  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl border bg-card px-6 py-9 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-muted"><FileSearch className="size-7" strokeWidth={1.7} aria-hidden /></span>
      <h2 className="text-lg font-semibold">Reading {title}…</h2>
      <ol aria-live="polite" className="flex w-full max-w-xs flex-col gap-3.5 text-left">
        {STAGES.map((label, i) => {
          const done = stage > i;
          const active = stage === i;
          return (
            <li key={label} className={cn("flex items-center gap-3", !done && !active && "text-muted-foreground")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", done ? "bg-success-tint text-success" : active ? "bg-highlight" : "bg-muted")}>
                {done ? <Check className="size-4" /> : active ? <LoaderCircle className="size-4 animate-spin" /> : <span className="size-1.5 rounded-full bg-current" />}
              </span>
              <span className={cn(active && "font-semibold")}>{label}</span>
            </li>
          );
        })}
      </ol>
      <p className="max-w-sm text-sm text-muted-foreground">This usually takes under a minute. You can leave this page. I&apos;ll keep reading.</p>
    </div>
  );
}
