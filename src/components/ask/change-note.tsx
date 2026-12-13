"use client";
import { Layers } from "lucide-react";
import { CitationChip } from "@/components/sources/citation-chip";
import { useSources, type SourceRef } from "@/components/sources/source-context";

/** A part of the change the answer already quoted (and checked word for word), to show right under the point. */
export type ChangePart = { refTo: SourceRef & { quote: string }; list: SourceRef[]; kind: string; label: string; fullLabel: string };

/** Under a point that cites a document's main copy when that document has a change in use: says the change wins.
 *  When the answer quoted the change, its words follow right here ("But the change says…"), so the clause that wins is
 *  never left below the fold; otherwise "See the change" opens its first page. */
export function ChangeNote({ text, firstPartId, parts = [] }: { text: string; firstPartId: string | null; parts?: ChangePart[] }) {
  const { open } = useSources();
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-start gap-2 text-[14px] leading-snug text-ink-soft text-pretty">
        <Layers className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
        <span>
          {text}
          {firstPartId && parts.length === 0 && (
            <>
              {" "}
              <button type="button" onClick={() => open({ passageId: firstPartId })} className="relative rounded-[4px] font-medium text-ink underline decoration-[color:var(--c-edge-hover)] underline-offset-[3px] outline-none hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3.5 pointer-coarse:after:content-['']">
                See the change
              </button>
            </>
          )}
        </span>
      </p>
      {parts.map((p) => (
        <div key={p.refTo.passageId} className="flex flex-col gap-2 rounded-row bg-[var(--c-fill)] p-3">
          <p className="text-[14px] leading-snug text-ink-soft">But the change says:</p>
          <p className="text-[16px] leading-[1.65] font-medium text-ink text-pretty">“{p.refTo.quote}”</p>
          <div className="flex flex-wrap gap-1.5">
            <CitationChip refTo={p.refTo} list={p.list} kind={p.kind} label={p.label} fullLabel={p.fullLabel} />
          </div>
        </div>
      ))}
    </div>
  );
}
