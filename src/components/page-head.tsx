"use client";
// Calwyn's PageHead: one head on every page, the title in Sentient Light with one quiet line under it and the actions
// at the right. On a computer the head sticks to the top as the page scrolls and slims: the title drops to 21 px, the
// line hides, and a ground fades in under it: the page's own colour at 92% under a 12 px blur, running across the whole
// work area and fading out over 14 px below the row in place of a hairline. The row keeps its height in the page while
// it is slimmer (`--head-give`), so nothing under it jumps. On a phone it stays in the page. Layout is CSS (`md:`);
// reduced motion turns the transitions off.
import { useEffect, useRef } from "react";
import { PAGE_LINE, PAGE_TITLE } from "@/components/page-head-type";
import { cn } from "@/lib/utils";

const SLIM_MS = 220;

/** The slim row's ground: one bar across the work area (the shell clips it with `overflow-x: clip`). */
const HEAD_BAR = cn(
  "md:before:pointer-events-none md:before:absolute md:before:top-0 md:before:-bottom-3.5 md:before:-left-[100vw] md:before:-right-[100vw] md:before:-z-10 md:before:content-['']",
  "md:before:backdrop-blur-md md:before:opacity-0 md:data-[condensed=true]:before:opacity-100",
  "md:before:bg-[color-mix(in_oklch,var(--c-bg)_92%,transparent)] md:before:[mask-image:linear-gradient(to_bottom,#000_calc(100%-14px),transparent)]",
);

export function PageTitle({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const head = headRef.current;
    if (!sentinel || !head || typeof IntersectionObserver === "undefined") return;
    // Slim once the row has stuck (its sentinel, just above it, has left the window). While it is slimmer, or growing
    // back, the difference stays under it as margin.
    let rest = head.offsetHeight;
    let slim = false;
    let settling = false;
    let settle: number | undefined;
    const give = () => {
      const height = head.offsetHeight;
      if (!slim && !settling) {
        rest = height;
        head.style.removeProperty("--head-give");
        return;
      }
      const gap = Math.max(0, rest - height);
      head.style.setProperty("--head-give", `${gap}px`);
      if (!slim && gap === 0) settling = false;
    };
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(give);
    sizes?.observe(head, { box: "border-box" });
    const stick = new IntersectionObserver(([entry]) => {
      const next = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      if (next === slim) return;
      if (next) rest = head.offsetHeight;
      slim = next;
      settling = !next;
      head.dataset.condensed = String(next);
      window.clearTimeout(settle);
      if (!next)
        settle = window.setTimeout(() => {
          settling = false;
          give();
        }, SLIM_MS + 80);
      give();
    });
    stick.observe(sentinel);
    return () => {
      stick.disconnect();
      sizes?.disconnect();
      window.clearTimeout(settle);
    };
  }, []);

  return (
    <>
      {/* Out of the flow, so the page's gap does not open above the head; it sits where the head starts. */}
      <div ref={sentinelRef} aria-hidden data-page-head-sentinel className="pointer-events-none absolute h-px w-px" />
      <header
        ref={headRef}
        data-page-head=""
        className={cn(
          "group/head relative flex items-center gap-4 max-md:flex-wrap max-md:gap-y-4",
          "md:sticky md:top-0 md:z-30 md:-mt-3.5 md:mb-[calc(var(--head-give,0px)-0.875rem)] md:py-3.5",
          // At rest only the row's own pieces take a press; slim, its ground covers the page scrolling under it.
          "md:not-data-[condensed=true]:pointer-events-none md:*:pointer-events-auto",
          HEAD_BAR,
          "md:data-[condensed=true]:py-2",
          "md:transition-[padding] md:duration-[220ms] md:ease-[var(--c-ease-out)] md:before:transition-[opacity] md:before:duration-[220ms] md:motion-reduce:transition-none md:motion-reduce:before:transition-none",
        )}
      >
        <div className="min-w-0 flex-1">
          <h1 className={cn(PAGE_TITLE, "md:transition-[font-size] md:duration-[220ms] md:ease-[var(--c-ease-out)] md:group-data-[condensed=true]/head:text-[21px] md:motion-reduce:transition-none")}>
            {title}
          </h1>
          {sub && <div data-page-head-line="" className={cn(PAGE_LINE, "empty:hidden md:group-data-[condensed=true]/head:hidden")}>{sub}</div>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2 max-md:w-full max-md:[&>*]:w-full md:ml-auto">{action}</div>}
      </header>
    </>
  );
}
