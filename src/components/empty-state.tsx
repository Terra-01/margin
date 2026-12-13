import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Calwyn's empty place (StatePage): a picture, one heading, one line, one ink button, centred on the ground with no
 *  box around it. Until Margin has its own ink drawings, the picture is a Lucide icon in a soft circle. */
export function EmptyState({
  icon: Icon, title, children, actions, tone = "muted", as: Heading = "h2", className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  tone?: "muted" | "success" | "warning";
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const toneCls = { muted: "bg-deep text-ink-soft", success: "bg-success-tint text-success", warning: "bg-warning-tint text-warning" }[tone];
  return (
    <section data-empty-place="" className={cn("mx-auto flex w-full max-w-[520px] flex-col items-center px-6 py-10 text-center md:py-14", className)}>
      <span aria-hidden className={cn("grid size-[72px] place-items-center rounded-full", toneCls)}>
        <Icon className="size-8" strokeWidth={1.6} />
      </span>
      <Heading className="mt-5 font-display text-2xl leading-tight font-medium tracking-[-0.02em] text-balance text-ink md:text-[28px]">{title}</Heading>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-ink-soft text-pretty md:text-base">{children}</div>}
      {actions && <div className="mt-6 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">{actions}</div>}
    </section>
  );
}
