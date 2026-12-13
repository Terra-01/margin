import Link from "next/link";
import { Brand } from "@/components/brand";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

/** A link to nothing: one page whatever it was (deleted, never there, or someone else's), so it names nothing. Inside
 *  the app's shell (a `notFound()` from an app page) the shell already shows the name, so the header hides. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas in-[[data-app-shell]]:min-h-[70dvh]">
      <header className="px-5 pt-5 md:px-10 md:pt-6 in-[[data-app-shell]]:hidden">
        <Brand />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <EmptyState art={<Art name="not-found" decorative className="w-[168px] max-md:w-[136px]" sizes="168px" />} as="h1" title="This page isn't here." actions={<Button size="xl" asChild><Link href="/">Go home</Link></Button>}>
          It may have been deleted, or the link is out of date. Your documents are safe.
        </EmptyState>
      </main>
    </div>
  );
}
