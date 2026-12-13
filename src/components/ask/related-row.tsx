"use client";
import { ChevronRight } from "lucide-react";
import { KindDot } from "@/components/kind";
import { useSources, type SourceRef } from "@/components/sources/source-context";

export function RelatedRow({ text, label, kind, refTo, list }: { text: string; label: string; kind: string; refTo: SourceRef; list: SourceRef[] }) {
  const { open } = useSources();
  return (
    <button type="button" onClick={() => open(refTo, list)} className="flex min-h-14 w-full items-start gap-3 rounded-row p-3 text-left outline-none transition-colors duration-150 hover:bg-[var(--c-fill)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue active:bg-[var(--c-fill-2)]">
      <KindDot kind={kind} className="mt-2" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] text-ink text-pretty">{text}</span>
        <span className="text-[13px] text-muted-foreground">{label}</span>
      </span>
      <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden />
    </button>
  );
}
