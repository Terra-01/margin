// The page head's type (Calwyn src/components/layout/page-head-type.ts), in a module with no "use client", so a route's
// loading skeleton (a server component) draws its title in the same place and size as the head that replaces it.

/** The title: Sentient Light, 28 px on a phone and 30 px on a computer, one line there. */
export const PAGE_TITLE =
  "font-display text-ink text-[28px] leading-[1.12] font-light tracking-[-0.04em] text-balance md:truncate md:text-[30px]";

/** The quiet line under it. */
export const PAGE_LINE = "text-ink-soft mt-[3px] text-[15px] leading-[1.45] text-pretty md:text-[15.5px]";
