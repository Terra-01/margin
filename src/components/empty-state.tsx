import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Calwyn's empty place (StatePage): a picture, one heading, one line, one ink button, centred on the ground with no
 *  box around it. The heading is Onest, so it never competes with the page's Sentient title above it. The picture is
 *  an illustration (`art`, an <Art />) where Margin has one, else a Lucide icon in a soft circle. */
export function EmptyState({
  icon: Icon, art, title, children, actions, tone = "muted", as: Heading = "h2", className,
}: {
  icon?: LucideIcon;
  art?: ReactNode;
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
      {art ?? (Icon && (
        <span aria-hidden className={cn("grid size-[72px] place-items-center rounded-full", toneCls)}>
          <Icon className="size-8" strokeWidth={1.6} />
        </span>
      ))}
      <Heading className="mt-5 text-[19px] leading-snug font-semibold tracking-[-0.01em] text-balance text-ink md:text-xl">{title}</Heading>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-ink-soft text-pretty md:text-base">{children}</div>}
      {actions && <div className="mt-6 flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">{actions}</div>}
    </section>
  );
}
