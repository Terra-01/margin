// Calwyn's soft row (Calwyn src/components/primitives/soft-row.tsx): a white card around a row, 16 px corners, one
// hairline and a faint lift. Stack them 8 px apart. A row that opens something tints on hover and fills on press
// (`data-press="row"`, globals.css).
import { cn } from "@/lib/utils";

export const SOFT_ROW = cn(
  "relative rounded-card bg-raised px-4 py-3 max-md:px-3 max-md:py-2.5",
  "shadow-[0_1px_2px_oklch(0.25_0.02_80/0.06),0_0_0_1px_var(--c-hair)]",
);

export const SOFT_ROW_PRESS =
  "transition-colors duration-150 ease-[var(--c-ease-out)] hover:bg-[color-mix(in_oklab,var(--c-raised),var(--c-ink)_4%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue motion-reduce:transition-none";
