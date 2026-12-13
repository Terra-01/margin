// Calwyn's rail: 1,040 px for lists (`wide`), its first 720 for reading, from the same left edge; a computer's top
// at 40 px so the title never moves. The head is PageTitle (page-head.tsx).
import { cn } from "@/lib/utils";

export { PageTitle } from "@/components/page-head";

/** The rail: 1,040 px for lists (`wide`), its first 720 for reading, from the same left edge. */
export function Page({ children, className, wide }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[calc(1040px+5rem)] px-5 md:px-10">
      <div className={cn("flex w-full flex-col gap-6 pt-5 pb-10 md:pt-10", wide ? "max-w-[1040px]" : "max-w-[720px]", className)}>{children}</div>
    </div>
  );
}

