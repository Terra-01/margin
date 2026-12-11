import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** A calm, centred state with one Lucide icon in a tinted circle. Used instead of illustrations. */
export function EmptyState({
  icon: Icon, title, children, actions, tone = "muted", className,
}: { icon: LucideIcon; title: string; children?: React.ReactNode; actions?: React.ReactNode; tone?: "muted" | "success" | "warning"; className?: string }) {
  const toneCls = { muted: "bg-muted text-foreground", success: "bg-success-tint text-success", warning: "bg-warning-tint text-warning" }[tone];
  return (
    <div className={cn("flex flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-10 text-center", className)}>
      <span className={cn("grid size-16 place-items-center rounded-full", toneCls)}>
        <Icon className="size-7" strokeWidth={1.7} aria-hidden />
      </span>
      <h2 className="max-w-md text-xl font-semibold tracking-tight text-balance">{title}</h2>
      {children && <div className="max-w-md text-[0.95rem] text-muted-foreground text-pretty">{children}</div>}
      {actions && <div className="mt-1 flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-center">{actions}</div>}
    </div>
  );
}
