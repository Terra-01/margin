"use client";
import { Button } from "@/components/ui/button";

/** Takes a person to the question box: it scrolls into view and the cursor waits in it. */
export function FocusBoxButton({ children, variant = "outline", disabled }: { children: React.ReactNode; variant?: "ink" | "outline"; disabled?: boolean }) {
  return (
    <Button
      variant={variant}
      size="xl"
      disabled={disabled}
      onClick={() => {
        const box = document.getElementById("question");
        box?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        box?.focus({ preventScroll: true });
      }}
    >
      {children}
    </Button>
  );
}
