"use client";
import { RotateCw, Unplug } from "lucide-react";
import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { FONTS } from "@/lib/fonts";
import "./globals.css";

/** next-themes' choice, read again: the root layout and its providers are what broke. */
function applyTheme() {
  try {
    const t = localStorage.getItem("theme");
    const dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  } catch {}
}

/** The last resort, for an error in the root layout itself: its own document, the stylesheet and fonts, the name in
 *  words and Try again alone, since the frame is the thing that broke. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    applyTheme();
    console.error(error);
  }, [error]);
  return (
    <html lang="en" className={`${FONTS} h-full antialiased`} suppressHydrationWarning>
      <head>
        <title>This didn&apos;t load · Margin</title>
        {/* Runs before paint when rendered on the server; in the browser it is inert text and the effect applies it. */}
        <script type={typeof window === "undefined" ? undefined : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${applyTheme.toString()})()` }} />
      </head>
      <body className="flex min-h-full flex-col bg-canvas">
        <header className="px-5 pt-5 md:px-10 md:pt-6">
          <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-ink">Margin</span>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 pb-16">
          <EmptyState icon={Unplug} as="h1" title="This didn't load." actions={<Button size="xl" onClick={() => retry()}><RotateCw />Try again</Button>}>
            That&apos;s on our side. Your documents are safe.
          </EmptyState>
        </main>
      </body>
    </html>
  );
}
