"use client";
import { Layers } from "lucide-react";
import { useSources } from "@/components/sources/source-context";

/** Under a point that cites a document's main copy when that document has a change in use: says the change wins,
 *  and opens the change's first page. */
export function ChangeNote({ text, firstPartId }: { text: string; firstPartId: string | null }) {
  const { open } = useSources();
  return (
    <p className="flex items-start gap-2 text-[14px] leading-snug text-ink-soft text-pretty">
      <Layers className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
      <span>
        {text}
        {firstPartId && (
          <>
            {" "}
            <button type="button" onClick={() => open({ passageId: firstPartId })} className="rounded-[4px] font-medium text-ink underline decoration-[color:var(--c-edge-hover)] underline-offset-[3px] outline-none hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue">
              See the change
            </button>
          </>
        )}
      </span>
    </p>
  );
}
