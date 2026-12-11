"use client";
import { KindDot } from "@/components/kind";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useSources, type SourceRef } from "./source-context";

/** A claim's source: document colour + short label. Hover previews the quote; click opens the page. */
export function CitationChip({ refTo, list, kind, label, className }: { refTo: SourceRef; list?: SourceRef[]; kind: string; label: string; className?: string }) {
  const { open } = useSources();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => open(refTo, list)}
          className={cn(
            "relative mx-0.5 inline-flex h-7 max-w-[13rem] items-center gap-1.5 rounded-full border bg-background px-2.5 align-[0.1em] text-[0.8rem] font-semibold leading-none whitespace-nowrap transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.96] after:absolute after:-inset-2 after:content-['']",
            className,
          )}
          aria-label={`Source: ${label}. Open the passage.`}
        >
          <KindDot kind={kind} />
          <span className="truncate">{label}</span>
        </button>
      </TooltipTrigger>
      {refTo.quote && <TooltipContent className="max-w-72 text-sm leading-snug">“{refTo.quote}”</TooltipContent>}
    </Tooltip>
  );
}
