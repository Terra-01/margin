import { Check, LoaderCircle, TriangleExclamationPoint } from "lucide-react";
import { cn } from "@/lib/utils";

/** Calwyn's StatePill: a soft tinted pill, never a press. Status is always a word plus an icon, never colour alone. */
export function StatusPill({ status, className }: { status: "processing" | "ready" | "failed"; className?: string }) {
  const s = {
    ready: { label: "Ready", icon: <Check />, cls: "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]" },
    processing: { label: "Reading", icon: <LoaderCircle className="animate-spin motion-reduce:animate-none" />, cls: "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]" },
    failed: { label: "Couldn't read", icon: <TriangleExclamationPoint />, cls: "bg-[var(--c-tint-amber)] text-[color:var(--c-tint-amber-ink)]" },
  }[status];
  return (
    <span data-state-pill={status} className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap [&_svg]:size-3.5", s.cls, className)}>
      {s.icon}
      {s.label}
    </span>
  );
}
