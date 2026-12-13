import { cn } from "@/lib/utils";

/** Calwyn's Home heading: a short ink mark, a quiet word over a hairline, and a quiet note at its right. */
export function HomeSection({ title, meta, className, children }: { title: string; meta?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("flex flex-col gap-2", className)}>
      <header className="flex items-baseline justify-between gap-3 border-b border-hair pb-2.5 text-[15px] text-ink-soft md:text-[14.5px]">
        <h2 className="min-w-0 font-normal">
          <span aria-hidden className="mr-2 inline-block h-1 w-2.5 rounded-[2px] bg-ink align-middle" />
          {title}
        </h2>
        {meta && <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{meta}</span>}
      </header>
      {children}
    </section>
  );
}
