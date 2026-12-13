"use client";
import { KindDot } from "@/components/kind";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useSources, type SourceRef } from "./source-context";

/** A point's source, right next to it: the document's colour and where ("Page 4 of Shop lease"). Hover previews the
 *  quote; a press opens the page with the quote marked. `fullLabel` is the longer name for screen readers, e.g. which
 *  document a change changes. The hit area reaches 44px around the 28px pill (the `after:` inset). */
export function CitationChip({ refTo, list, kind, label, fullLabel, className }: { refTo: SourceRef; list?: SourceRef[]; kind: string; label: string; fullLabel?: string; className?: string }) {
  const { open } = useSources();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => open(refTo, list)}
          className={cn(
            "relative mx-0.5 inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-hair bg-raised px-2.5 align-[0.1em] text-[13px] leading-none font-medium whitespace-nowrap text-ink outline-none transition-[background-color,transform] duration-[var(--c-press-ms)] ease-[var(--c-ease-out)] hover:bg-[linear-gradient(var(--c-fill),var(--c-fill)),linear-gradient(var(--c-raised),var(--c-raised))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue active:[transform:var(--c-press-transform)] after:absolute after:-inset-2 after:content-['']",
            className,
          )}
          aria-label={`Source: ${fullLabel ?? label}. Open the page.`}
        >
          <KindDot kind={kind} />
          <span className="truncate">{label}</span>
        </button>
      </TooltipTrigger>
      {refTo.quote && <TooltipContent className="max-w-72 text-sm leading-snug">“{refTo.quote}”</TooltipContent>}
    </Tooltip>
  );
}
