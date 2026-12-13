"use client"

import { Loader2Icon } from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Calwyn's toast: the ink pill at the bottom centre on every width (a 16px card on a phone), a short past-tense
// receipt, its one action a small light button. No tone icon (globals.css); a loading toast keeps its spinner.
// On a phone it sits above the tab bar (`--docked-nav-h`, set while the bar is on the page).

/** How long a toast stays: long enough that an Undo or Try again can still be pressed. Hovering pauses it. */
export const TOAST_MS = 8_000

const BOTTOM = "calc(var(--docked-nav-h, 0px) + 16px)"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-center"
      offset={{ bottom: BOTTOM }}
      mobileOffset={{ bottom: BOTTOM }}
      className="toaster group"
      icons={{ loading: <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" /> }}
      toastOptions={{
        duration: TOAST_MS,
        classNames: {
          toast:
            "group toast border-transparent! bg-ink! text-on-ink! font-sans! text-[14px]! shadow-[var(--sh-md)]! max-md:rounded-2xl! md:rounded-full! md:px-5!",
          title: "font-medium!",
          description: "text-on-ink! opacity-80!",
          actionButton:
            "rounded-full! font-medium! max-md:bg-on-ink/15! max-md:text-on-ink! md:bg-deep! md:text-ink!",
          cancelButton: "rounded-full! bg-transparent! text-on-ink! opacity-80!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
