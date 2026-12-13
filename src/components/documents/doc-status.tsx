import { Check, LoaderCircle, TriangleExclamationPoint } from "lucide-react";
import { cn } from "@/lib/utils";

/** A document's state in words anyone reads at a glance, in StatusPill's soft tinted pill (status.tsx). */
export const DOC_STATUS = {
  ready: { label: "Ready to ask", icon: Check, cls: "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]" },
  processing: { label: "Reading it…", icon: LoaderCircle, cls: "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]" },
  failed: { label: "Couldn't read it", icon: TriangleExclamationPoint, cls: "bg-[var(--c-tint-amber)] text-[color:var(--c-tint-amber-ink)]" },
} as const;

export function DocStatus({ status, label, className }: { status: keyof typeof DOC_STATUS; label?: string; className?: string }) {
  const s = DOC_STATUS[status];
  const Icon = s.icon;
  return (
    <span data-state-pill={status} className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap [&_svg]:size-3.5", s.cls, className)}>
      <Icon aria-hidden className={cn(status === "processing" && "animate-spin motion-reduce:animate-none")} />
      {label ?? s.label}
    </span>
  );
}
