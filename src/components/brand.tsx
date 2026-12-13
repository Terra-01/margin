import Link from "next/link";
import { cn } from "@/lib/utils";

/** Margin's mark (an ink tile with its margin rule) and its name in Sentient. `labelClassName` hides the name where
 *  only the mark fits (the icon rail). */
export function Brand({ href = "/", labelClassName }: { href?: string; labelClassName?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue" aria-label="Margin home">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-ink">
        <span className="h-3.5 w-[3px] rounded-full bg-on-ink" />
      </span>
      <span className={cn("font-display text-[19px] font-medium tracking-[-0.02em] text-ink", labelClassName)}>Margin</span>
    </Link>
  );
}
