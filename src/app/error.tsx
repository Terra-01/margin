"use client";
import { RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Brand } from "@/components/brand";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

/** A page outside the app (or the app's own frame) that could not load: whose fault, what is safe, one way on. */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="px-5 pt-5 md:px-10 md:pt-6">
        <Brand />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <EmptyState
          art={<Art name="error" decorative className="w-[168px] max-md:w-[136px]" sizes="168px" />}
          as="h1"
          title="This didn't load."
          actions={
            <>
              <Button size="xl" onClick={() => retry()}><RotateCw />Try again</Button>
              <Button size="xl" variant="outline" asChild><Link href="/">Go home</Link></Button>
            </>
          }
        >
          That&apos;s on our side. Your documents are safe.
        </EmptyState>
      </main>
    </div>
  );
}
