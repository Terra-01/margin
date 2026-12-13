"use client";
import { ChevronRight } from "lucide-react";
import { KindDot } from "@/components/kind";
import { useSources, type SourceRef } from "@/components/sources/source-context";

export function RelatedRow({ text, label, kind, refTo, list }: { text: string; label: string; kind: string; refTo: SourceRef; list: SourceRef[] }) {
  const { open } = useSources();
  return (
    <button type="button" onClick={() => open(refTo, list)} className="flex min-h-14 w-full items-start gap-3 rounded-xl p-2.5 text-left hover:bg-muted">
      <KindDot kind={kind} className="mt-2" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-pretty">{text}</span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </span>
      <ChevronRight className="mt-1 size-5 shrink-0 text-muted-foreground" aria-hidden />
    </button>
  );
}
