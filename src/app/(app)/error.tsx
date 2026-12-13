"use client";
import { RotateCw } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

/** A page in the app that could not load, inside the shell: whose fault, what is safe, Try again, and Go home on
 *  every page but Home itself. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  const home = usePathname() === "/ask";
  useEffect(() => console.error(error), [error]);
  return (
    <div className="flex min-h-[70dvh] items-center justify-center px-4">
      <EmptyState
        art={<Art name="error" decorative className="w-[168px] max-md:w-[136px]" sizes="168px" />}
        as="h1"
        title="This didn't load."
        actions={
          <>
            <Button size="xl" onClick={() => retry()}><RotateCw />Try again</Button>
            {!home && <Button size="xl" variant="outline" asChild><Link href="/ask">Go home</Link></Button>}
          </>
        }
      >
        That&apos;s on our side. Your documents are safe.
      </EmptyState>
    </div>
  );
}
