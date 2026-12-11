import { Check, LoaderCircle, TriangleExclamationPoint } from "lucide-react";
import { cn } from "@/lib/utils";

/** Status is always a word plus an icon, never colour alone. */
export function StatusPill({ status, className }: { status: "processing" | "ready" | "failed"; className?: string }) {
  const s = {
    ready: { label: "Ready", icon: <Check />, cls: "bg-success-tint text-success" },
    processing: { label: "Reading", icon: <LoaderCircle className="animate-spin" />, cls: "bg-muted text-muted-foreground" },
    failed: { label: "Couldn't read", icon: <TriangleExclamationPoint />, cls: "bg-warning-tint text-warning" },
  }[status];
  return (
    <span className={cn("inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5", s.cls, className)}>
      {s.icon}
      {s.label}
    </span>
  );
}
